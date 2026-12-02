/**
 * AI 情报空间 —— 服务端入口。
 *
 * 一个进程同时承担三件事：
 *  1. MCP stdio 服务器（Agent 调 intel_* 工具写入与查询）
 *  2. 面板 HTTP 后端（/rpc、/app/）
 *  3. 数据层（node:sqlite，位于 ${PLUGIN_DATA}/intel.db）
 *
 * 采集由 Agent + 内置浏览器完成（本机 IP 信誉决定 curl 抓不到这三源），
 * 本服务只负责「入库标准化、去重、聚类、分类、评分、告警」。
 */
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startService } from '../../../_shared/server-kit.mjs'
import { CATEGORIES, CATEGORY_LABELS, openDb } from './db.mjs'
import { collectAipromonow } from './aipromonow.mjs'
import { CLEAN_OBTAIN, OBTAIN_LABELS, OBTAIN_MODES, REVIEW_RUBRIC } from './judge.mjs'
import { clusterMembers, evaluateAlerts, ingestBatch } from './pipeline.mjs'
import { SOURCES, SOURCE_KEYS, sourceChecklist, sourceMeta } from './sources.mjs'

const PLUGIN = 'ai-intel'
const VERSION = '0.3.0'
const PORT_BASE = Number(process.env.PANEL_PORT_BASE || 41373)

/**
 * 同时支持两种运行形态：
 *  - 打包产物 `<plugin>/server.mjs`：本目录就是插件根
 *  - 源码 `src/server/index.mjs`：插件根在上两级
 */
const HERE = fileURLToPath(new URL('./', import.meta.url))
const PLUGIN_ROOT = existsSync(join(HERE, 'web')) || existsSync(join(HERE, 'plugin.json'))
  ? HERE
  : fileURLToPath(new URL('../../', import.meta.url))
const DATA_DIR = process.env.PLUGIN_DATA_DIR || process.env.AI_INTEL_DATA || join(PLUGIN_ROOT, '.data')
const APP_DIR = process.env.AI_INTEL_APP_DIR || join(PLUGIN_ROOT, 'web')

const db = openDb(DATA_DIR)

/* ------------------------------------------------------------------ */
/* 工具集合                                                            */
/* ------------------------------------------------------------------ */

const tools = [
  {
    name: 'intel_ingest',
    description:
      '把 Agent 从 X / Reddit / LINUX DO 采集到的条目批量写入情报库。服务端统一做 URL 规范化、精确与近似去重、跨源聚类、分类与评分。' +
      '每条至少要有 source、title、url；建议同时给 source_id（平台内 id）、author、summary、engagement、posted_at。' +
      'aipromonow 源不用这个工具（它由 intel_collect_aipromonow 自己抓并写入）。' +
      '重复条目会被静默跳过并计入 duplicates，不会报错。',
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', enum: SOURCE_KEYS, description: '来源：x / reddit / linuxdo（aipromonow 请用 intel_collect_aipromonow）' },
        fetch_status: {
          type: 'string',
          enum: ['ok', 'rate_limited', 'failed'],
          description: '本轮采集结果。被限流（HTTP 429 / Too Many Requests）填 rate_limited：记为降级，不累加连续失败；被拦截、登录失效、解析失败填 failed（items 可为空数组）。默认 ok。',
        },
        fetch_error: { type: 'string', description: '采集失败或降级时的简短原因，如「HTTP 429」「Just a moment 拦截页」' },
        items: {
          type: 'array',
          description: '条目数组',
          items: {
            type: 'object',
            properties: {
              source_id: { type: 'string', description: '平台内 id（X 的 status id、Reddit 的 post id、LINUX DO 的 topic id）' },
              url: { type: 'string' },
              title: { type: 'string' },
              author: { type: 'string' },
              summary: { type: 'string' },
              category: { type: 'string', enum: CATEGORIES, description: '可选：人工/模型判定分类，留空则由规则分类' },
              obtain: {
                type: 'string',
                enum: OBTAIN_MODES,
                description: '可选：领取方式。给了就优先于关键词兜底判定（仅 freebie 生效）',
              },
              expires_at: { description: '可选：活动截止时间（毫秒/秒时间戳或 ISO 字符串）。过期后默认查询不再返回该条' },
              tags: { type: 'array', items: { type: 'string' } },
              posted_at: { description: '发布时间：毫秒/秒时间戳或 ISO 字符串' },
              engagement: {
                type: 'object',
                description: '互动量。X: likes/replies/reposts/views；Reddit: upvotes/comments；LINUX DO: replies/views/likes',
              },
            },
            required: ['url', 'title'],
          },
        },
      },
      required: ['source', 'items'],
    },
  },
  {
    name: 'intel_collect_aipromonow',
    description:
      '采集 AI 优惠雷达（aipromonow.com）的优惠与免费额度、签到活动、免费 API 中转站，并直接写入情报库。' +
      '服务端自己抓（不需要浏览器）：配置 AIPROMONOW_API_KEY 时走官方 API（1000 次/天），否则解析网页数据。' +
      '自动丢弃已失效（status 非 live/verified）和已过截止时间的条目，并保留领取资格、有效期、优惠码、官方领取链接。' +
      '适合回答「最近有什么能白嫖的 AI 会员 / 免费额度 / 重置卡」。',
    inputSchema: {
      type: 'object',
      properties: {
        kinds: {
          type: 'array',
          items: { type: 'string', enum: ['deals', 'checkins', 'free-models'] },
          description: '要抓的数据线，默认 ["deals"]',
        },
        pages: { type: 'number', description: 'deals 抓几页（1–18，默认 3）。列表按更新时间倒序，前 3 页≈最近一周' },
        sinceDays: { type: 'number', description: '只要最近 N 天更新的（可选）；给定时整页都超窗就提前停' },
        apiKey: { type: 'string', description: '可选：官方 API 密钥。留空则读环境变量 AIPROMONOW_API_KEY，仍为空则解析网页' },
        dryRun: { type: 'boolean', description: '只采集不入库，返回将写入的条数与过滤统计' },
      },
    },
  },
  {
    name: 'intel_query',
    description: '按时间窗、分类、源、关键词、状态查询情报条目，默认按热度分排序。用于回答「最近有什么免费福利」「这周 AI 工具热点」这类问题。',
    inputSchema: {
      type: 'object',
      properties: {
        sinceHours: { type: 'number', description: '时间窗小时数，默认 72' },
        category: { type: 'string', description: `分类：all 或 ${CATEGORIES.join(' / ')}` },
        source: { type: 'string', description: 'x / reddit / linuxdo / aipromonow / all' },
        q: { type: 'string', description: '标题/摘要/作者关键词' },
        status: { type: 'string', description: 'new / read / saved / ignored / all' },
        minScore: { type: 'number', description: '最低热度分' },
        limit: { type: 'number', description: '条数上限，默认 50' },
        sort: { type: 'string', enum: ['score', 'recent', 'heat'] },
        obtain: { description: `获取方式过滤（仅 freebie 有值），单值或数组：${OBTAIN_MODES.join(' / ')}。「真福利」= ['free','conditional']` },
        hideRejected: { type: 'boolean', description: '隐藏二审判否的条目' },
      },
    },
  },
  {
    name: 'intel_digest',
    description: '生成一段可直接给人看的情报摘要：总量、分类分布、Top 热点、免费福利、跨源热议、源健康与未确认告警。',
    inputSchema: {
      type: 'object',
      properties: {
        sinceHours: { type: 'number', description: '统计窗口，默认 24' },
        topN: { type: 'number', description: 'Top 条数，默认 10' },
      },
    },
  },
  {
    name: 'intel_sources',
    description: '读取各源的采集规格与当前健康状态（最近成功时间、连续失败次数、累计入库量），以及每个源该怎么抓的提示。',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'intel_alerts',
    description: '读取未确认告警（源失败、断流、免费福利、跨源热议、零产出）。',
    inputSchema: {
      type: 'object',
      properties: {
        includeAcked: { type: 'boolean' },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'intel_ack_alert',
    description: '确认（关闭）一条告警。',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
    },
  },
  {
    name: 'intel_mark',
    description: '标记一条情报的状态：read（已读）/ saved（收藏，不会被自动清理）/ ignored（忽略）/ new（复位）。',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        status: { type: 'string', enum: ['new', 'read', 'saved', 'ignored'] },
      },
      required: ['id', 'status'],
    },
  },
  {
    name: 'intel_stats',
    description: '读取统计数据：总量、未读、聚类数、跨源聚类数、分类分布、源分布、时间序列、采集轮次记录。',
    inputSchema: {
      type: 'object',
      properties: { sinceHours: { type: 'number' } },
    },
  },
  {
    name: 'intel_cluster',
    description: '读取某个跨源聚类的全部成员（同一件事在几个源分别怎么说的）。',
    inputSchema: {
      type: 'object',
      properties: { clusterId: { type: 'string' } },
      required: ['clusterId'],
    },
  },
  {
    name: 'intel_review_queue',
    description:
      '取待二审的条目（默认按热度从高到低 30 条）以及二审口径 rubric。采集一轮写入后调用：你按 rubric 逐条判断，再用 intel_review 回填。' +
      '二审结论优先于规则分类，会直接影响分数、福利告警与面板筛选。',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: '条数，默认 30，上限 100' },
        sinceHours: { type: 'number', description: '时间窗，默认 168' },
        includeReviewed: { type: 'boolean', description: '包含已审条目（复审用）' },
      },
    },
  },
  {
    name: 'intel_review',
    description: '回填二审结论。每条 { id, keep, category, obtain, quality, reason }，口径见 intel_review_queue 返回的 rubric。返回每条的新旧分数与分数构成。',
    inputSchema: {
      type: 'object',
      properties: {
        verdicts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              keep: { type: 'boolean', description: '有没有信息价值' },
              category: { type: 'string', enum: CATEGORIES },
              obtain: { type: 'string', enum: OBTAIN_MODES, description: '仅 freebie 填' },
              quality: { type: 'number', description: '1–5 星' },
              reason: { type: 'string', description: '一句中文依据' },
            },
            required: ['id', 'keep'],
          },
        },
      },
      required: ['verdicts'],
    },
  },
  {
    name: 'intel_rescore',
    description: '零成本重整：规则或评分口径更新后，按当前规则重算全部历史条目的分类、获取方式与分数（已二审的保留二审分类），不需要重新采集。',
    inputSchema: {
      type: 'object',
      properties: { reclassify: { type: 'boolean', description: '未审条目是否重跑规则分类，默认 true' } },
    },
  },
  {
    name: 'intel_prune',
    description: '清理旧数据：删除超过 keepDays 天的非收藏条目与空聚类。默认 30 天。',
    inputSchema: {
      type: 'object',
      properties: { keepDays: { type: 'number' } },
    },
  },
]

/* ------------------------------------------------------------------ */
/* 业务实现（工具与 RPC 共用）                                          */
/* ------------------------------------------------------------------ */

function doIngest({ source, items = [], runId, fetch_status: fetchStatus = 'ok', fetch_error: fetchError = null }) {
  if (!SOURCE_KEYS.includes(source)) throw new Error(`未知来源: ${source}`)
  if (!Array.isArray(items)) throw new Error('items 必须是数组')
  const status = ['ok', 'rate_limited', 'failed'].includes(fetchStatus) ? fetchStatus : 'ok'
  const run = runId ?? db.startRun(source)
  const report = ingestBatch(db, { source, items, runId: run, fetchStatus: status, fetchError })
  const alerts = evaluateAlerts(db)
  const pendingReview = db.reviewQueue({ limit: 1 }).pending
  return { ...report, runId: run, newAlerts: alerts, pendingReview }
}

/**
 * 采集 aipromonow 并入库。
 * 与其他三源不同，这个源不需要 Agent 参与抓取：服务端直连站点（或官方 API），
 * 解析、状态过滤、obtain 判定、过期计算都在插件内完成，避免每轮重写脚本。
 */
async function doCollectAipromonow({ kinds = ['deals'], pages = 3, sinceDays = null, apiKey = null, dryRun = false } = {}) {
  const key = apiKey || process.env.AIPROMONOW_API_KEY || null
  const collected = await collectAipromonow({ kinds, pages, sinceDays, apiKey: key })

  if (dryRun) {
    return {
      dryRun: true,
      channel: collected.channel,
      stats: collected.stats,
      collectErrors: collected.errors,
      preview: collected.items.slice(0, 8).map((item) => ({
        title: item.title,
        obtain: item.obtain,
        expires_at: item.expires_at ? new Date(item.expires_at).toISOString() : null,
        url: item.url,
      })),
    }
  }

  const source = 'aipromonow'
  const run = db.startRun(source)
  // 抓到了但全被过滤（失效/过期）仍算成功；一条没拿到且有错误才算失败
  const fetchStatus = collected.errors.length && !collected.stats.fetched ? 'failed' : 'ok'
  const fetchError = collected.errors.length
    ? collected.errors.map((e) => `${e.kind}${e.page ? `#${e.page}` : ''}: ${e.reason}`).join('; ')
    : null
  const report = ingestBatch(db, { source, items: collected.items, runId: run, fetchStatus, fetchError })
  const alerts = evaluateAlerts(db)

  return {
    channel: collected.channel,
    stats: collected.stats,
    collectErrors: collected.errors,
    fetched: report.fetched,
    inserted: report.inserted,
    duplicates: report.duplicates,
    merged: report.merged,
    ingestErrors: report.errors,
    runId: run,
    newAlerts: alerts,
    pendingReview: db.reviewQueue({ limit: 1 }).pending,
  }
}

function doReview({ verdicts = [] } = {}) {  const result = db.applyReview(verdicts)
  const alerts = evaluateAlerts(db)
  return { ...result, newAlerts: alerts, pendingReview: db.reviewQueue({ limit: 1 }).pending }
}

function doDigest({ sinceHours = 24, topN = 10 } = {}) {
  const stats = db.stats({ sinceHours })
  const top = db.query({ sinceHours, limit: topN, sort: 'score', status: 'all' })
  const freebies = db.query({ sinceHours: Math.max(sinceHours, 72), category: 'freebie', obtain: CLEAN_OBTAIN, hideRejected: true, limit: 8, status: 'all' })
  const pendingReview = db.reviewQueue({ limit: 1, sinceHours: Math.max(sinceHours, 168) }).pending
  const alerts = db.listAlerts({ limit: 20 })
  const clusters = db.db.prepare('SELECT * FROM clusters WHERE last_seen>=? ORDER BY heat DESC LIMIT 10')
    .all(Date.now() - sinceHours * 3_600_000)
    .map((c) => ({ ...c, sources: safeJson(c.sources, []) }))

  const lines = []
  lines.push(`# AI 情报摘要（最近 ${sinceHours} 小时）`)
  lines.push('')
  lines.push(`共 ${stats.total} 条，未读 ${stats.unread}；跨源聚类 ${stats.crossSource} 组。`)
  const catLine = stats.byCategory.map((c) => `${CATEGORY_LABELS[c.category] ?? c.category} ${c.n}`).join('、')
  if (catLine) lines.push(`分类分布：${catLine}`)
  const srcLine = stats.bySource.map((s) => `${sourceMeta(s.source).label} ${s.n} 条（均分 ${s.avg_score ?? 0}）`).join('、')
  if (srcLine) lines.push(`来源分布：${srcLine}`)
  lines.push('')
  if (top.length) {
    lines.push(`## 热度 Top ${top.length}`)
    top.forEach((item, index) => {
      const src = sourceMeta(item.source).label
      const cross = item.cluster && item.cluster.sources.length > 1 ? ` · 跨 ${item.cluster.sources.length} 源` : ''
      lines.push(`${index + 1}. [${item.score}] ${item.title} — ${src}${cross}`)
      lines.push(`   ${item.url}`)
    })
    lines.push('')
  }
  if (freebies.length) {
    lines.push('## 免费福利（直接可领 / 有条件）')
    freebies.forEach((item) => lines.push(`- [${item.score}] ${item.title} — ${sourceMeta(item.source).label} · ${OBTAIN_LABELS[item.obtain] ?? '未判定'}${item.ai_reason ? `（${item.ai_reason}）` : ''}\n  ${item.url}`))
    lines.push('')
  }
  if (clusters.length) {
    lines.push('## 跨源热议')
    clusters.forEach((c) => {
      if (c.item_count > 1) lines.push(`- ${c.title}（${c.sources.length} 源 / ${c.item_count} 条 / 热 ${c.heat}）`)
    })
    lines.push('')
  }
  if (pendingReview) {
    lines.push(`还有 ${pendingReview} 条未二审（分数目前只按规则算），可调用 intel_review_queue 处理。`)
    lines.push('')
  }
  if (alerts.length) {
    lines.push('## 待处理告警')
    alerts.forEach((a) => lines.push(`- [${a.severity}] ${a.message}`))
  }
  return {
    sinceHours,
    stats,
    top,
    freebies,
    clusters,
    alerts,
    pendingReview,
    markdown: lines.join('\n'),
  }
}

async function callTool(name, args = {}) {
  switch (name) {
    case 'intel_ingest':
      return doIngest(args)
    case 'intel_collect_aipromonow':
      return doCollectAipromonow(args)
    case 'intel_query':
      return { items: db.query(args), total: db.query({ ...args, limit: 1000 }).length }
    case 'intel_digest':
      return doDigest(args)
    case 'intel_sources': {
      const states = new Map(db.db.prepare('SELECT * FROM source_state').all().map((s) => [s.source, s]))
      return {
        checklist: sourceChecklist().map((s) => ({ ...s, state: states.get(s.key) ?? null })),
        specs: SOURCES,
      }
    }
    case 'intel_alerts':
      return { alerts: db.listAlerts(args) }
    case 'intel_ack_alert':
      return db.ackAlert(args.id)
    case 'intel_mark':
      return { item: db.mark(args.id, args.status) }
    case 'intel_stats':
      return db.stats(args)
    case 'intel_cluster':
      return { members: clusterMembers(db, args.clusterId), cluster: db.clusterInfo(args.clusterId) }
    case 'intel_review_queue':
      return { ...db.reviewQueue(args), rubric: REVIEW_RUBRIC }
    case 'intel_review':
      return doReview(args)
    case 'intel_rescore':
      return db.rescore(args)
    case 'intel_prune':
      return db.prune(args)
    default:
      throw new Error(`未知工具: ${name}`)
  }
}

/* ------------------------------------------------------------------ */
/* 面板 RPC                                                            */
/* ------------------------------------------------------------------ */

const rpc = {
  'intel.ingest': (args) => doIngest(args),
  'intel.collectAipromonow': (args) => doCollectAipromonow(args),
  'intel.query': (args) => ({ items: db.query(args), categories: CATEGORY_LABELS }),
  'intel.stats': (args) => db.stats(args),
  'intel.alerts': (args) => ({ alerts: db.listAlerts(args) }),
  'intel.ack': (args) => db.ackAlert(args.id),
  'intel.mark': (args) => ({ item: db.mark(args.id, args.status) }),
  'intel.digest': (args) => doDigest(args),
  'intel.sources': () => {
    const states = new Map(db.db.prepare('SELECT * FROM source_state').all().map((s) => [s.source, s]))
    return { checklist: sourceChecklist().map((s) => ({ ...s, state: states.get(s.key) ?? null })), specs: SOURCES }
  },
  'intel.cluster': (args) => ({ members: clusterMembers(db, args.clusterId), cluster: db.clusterInfo(args.clusterId) }),
  'intel.meta': () => ({
    plugin: PLUGIN,
    version: VERSION,
    dataDir: DATA_DIR,
    categories: CATEGORIES.map((key) => ({ key, label: CATEGORY_LABELS[key] })),
    obtain: OBTAIN_MODES.map((key) => ({ key, label: OBTAIN_LABELS[key], clean: CLEAN_OBTAIN.includes(key) })),
    sources: Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k, { label: v.label, color: v.color, loginRequired: v.loginRequired }])),
  }),
  'intel.prune': (args) => db.prune(args),
  'intel.reviewQueue': (args) => ({ ...db.reviewQueue(args), rubric: REVIEW_RUBRIC }),
  'intel.review': (args) => doReview(args),
  'intel.rescore': (args) => db.rescore(args),
}

/* ------------------------------------------------------------------ */
/* 启动                                                                */
/* ------------------------------------------------------------------ */

await startService({
  plugin: PLUGIN,
  version: VERSION,
  portBase: PORT_BASE,
  portTries: 10,
  dataDir: DATA_DIR,
  appDir: APP_DIR,
  tools,
  callTool,
  rpc,
})

function safeJson(value, fallback) {
  if (value == null) return fallback
  try { return JSON.parse(value) } catch { return fallback }
}

function jsonParse(text) {
  try { return JSON.parse(text) } catch { return null }
}
