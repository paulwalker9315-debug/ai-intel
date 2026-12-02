/**
 * AI 情报空间 —— 数据层（node:sqlite，零外部依赖）
 *
 * 设计原则：
 *  - 一条情报 = 源内唯一（source + source_id），跨源同一件事靠 cluster 合并
 *  - 去重两道闸：URL 规范化精确重复 → 标题指纹近似重复
 *  - 所有时间戳统一用毫秒整数，避免 SQLite 时区与字符串比较问题
 */
import { DatabaseSync } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { OBTAIN_MODES, finalScore, guessObtain } from './judge.mjs'

export const CATEGORIES = [
  'freebie',    // 免费福利 / 白嫖 / 额度
  'model',      // 模型发布 / 权重 / benchmark
  'oss',        // 开源项目 / 仓库
  'tool',       // 工具 / CLI / 客户端 / 插件
  'paper',      // 论文 / 研究
  'tutorial',   // 教程 / 实践 / 踩坑
  'hotspot',    // 行业热点 / 融资 / 争议
  'discussion', // 泛讨论 / 求助
  'other',
]

export const CATEGORY_LABELS = {
  freebie: '免费福利',
  model: '模型发布',
  oss: '开源项目',
  tool: '工具新品',
  paper: '论文研究',
  tutorial: '教程实践',
  hotspot: '行业热点',
  discussion: '讨论求助',
  other: '其他',
}

const SCHEMA = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS items (
  id           TEXT PRIMARY KEY,
  source       TEXT NOT NULL,
  source_id    TEXT NOT NULL,
  url          TEXT NOT NULL,
  url_key      TEXT NOT NULL,
  title        TEXT NOT NULL,
  author       TEXT,
  summary      TEXT,
  category     TEXT NOT NULL DEFAULT 'other',
  tags         TEXT NOT NULL DEFAULT '[]',
  score        REAL NOT NULL DEFAULT 0,
  engagement   TEXT NOT NULL DEFAULT '{}',
  fingerprint  TEXT,
  tokens       TEXT,
  cluster_id   TEXT,
  posted_at    INTEGER,
  expires_at   INTEGER,
  fetched_at   INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'new',
  raw          TEXT,
  UNIQUE(source, source_id)
);
CREATE INDEX IF NOT EXISTS idx_items_posted  ON items(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_cat     ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_urlkey  ON items(url_key);
CREATE INDEX IF NOT EXISTS idx_items_cluster ON items(cluster_id);
CREATE INDEX IF NOT EXISTS idx_items_score   ON items(score DESC);

CREATE TABLE IF NOT EXISTS clusters (
  id          TEXT PRIMARY KEY,
  title       TEXT,
  sources     TEXT NOT NULL DEFAULT '[]',
  item_count  INTEGER NOT NULL DEFAULT 0,
  heat        REAL NOT NULL DEFAULT 0,
  first_seen  INTEGER,
  last_seen   INTEGER
);

CREATE TABLE IF NOT EXISTS runs (
  id          TEXT PRIMARY KEY,
  started_at  INTEGER NOT NULL,
  finished_at INTEGER,
  source      TEXT,
  fetched     INTEGER NOT NULL DEFAULT 0,
  inserted    INTEGER NOT NULL DEFAULT 0,
  duplicates  INTEGER NOT NULL DEFAULT 0,
  errors      TEXT,
  status      TEXT NOT NULL DEFAULT 'running'
);

CREATE TABLE IF NOT EXISTS source_state (
  source               TEXT PRIMARY KEY,
  last_run_at          INTEGER,
  last_ok_at           INTEGER,
  last_error           TEXT,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  total_items          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alerts (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  severity   TEXT NOT NULL,
  source     TEXT,
  item_id    TEXT,
  message    TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  acked_at   INTEGER
);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at DESC);
`

const DAY = 86_400_000

function sha1(text) {
  return createHash('sha1').update(text).digest('hex')
}

/* ------------------------------------------------------------------ */
/* 规范化                                                              */
/* ------------------------------------------------------------------ */

const TRACKING_PARAMS = /^(utm_|ref|ref_src|ref_url|source|fbclid|gclid|igshid|si|s|t)$/i

/** URL 规范化：协议/主机小写、去追踪参数、去 fragment、去尾斜杠。 */
export function normalizeUrl(input) {
  const raw = String(input ?? '').trim()
  if (!raw) return ''
  let url
  try {
    url = new URL(raw)
  } catch {
    return raw.toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '')
  }
  url.protocol = url.protocol.toLowerCase()
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, '')
  const keep = new URLSearchParams()
  for (const [k, v] of url.searchParams) {
    if (!TRACKING_PARAMS.test(k)) keep.append(k, v)
  }
  url.search = keep.toString()
  url.hash = ''
  let out = url.toString()
  out = out.replace(/\/+$/, '')
  return out
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'are', 'was', 'were',
  'with', 'this', 'that', 'it', 'as', 'at', 'by', 'from', 'be', 'has', 'have', 'will', 'can',
  'new', 'how', 'what', 'why', 'you', 'your', 'my', 'we', 'our', 'i', 'me',
  '的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也',
  '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那',
])

/** 标题特征词：英文按词切，中文按二元字组切。 */
export function tokenizeTitle(title) {
  const text = String(title ?? '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#*_`>\[\]()（）【】「」『』《》"'“”‘’·、，,。.!！?？:：;；|/\\+=~^$%&@-]/g, ' ')
  const tokens = []
  const latin = text.match(/[a-z0-9][a-z0-9.+-]{1,}/g) ?? []
  for (const word of latin) {
    if (word.length < 2 || STOPWORDS.has(word)) continue
    tokens.push(word)
  }
  const cjk = text.match(/[\u4e00-\u9fff]+/g) ?? []
  for (const run of cjk) {
    if (run.length === 1) {
      if (!STOPWORDS.has(run)) tokens.push(run)
      continue
    }
    for (let i = 0; i < run.length - 1; i += 1) {
      const bigram = run.slice(i, i + 2)
      if (STOPWORDS.has(bigram)) continue
      tokens.push(bigram)
    }
  }
  return tokens
}

/** 64 位 SimHash（十六进制字符串）。 */
export function simhash64(tokens) {
  if (!tokens.length) return '0'.repeat(16)
  const vec = new Array(64).fill(0)
  const seen = new Set()
  for (const token of tokens) {
    const key = sha1(token).slice(0, 16)
    if (seen.has(key)) continue
    seen.add(key)
    for (let bit = 0; bit < 64; bit += 1) {
      const hexDigit = parseInt(key[bit >> 2], 16)
      const on = ((hexDigit >> (3 - (bit & 3))) & 1) === 1
      vec[bit] += on ? 1 : -1
    }
  }
  let out = ''
  for (let nibble = 0; nibble < 16; nibble += 1) {
    let value = 0
    for (let bit = 0; bit < 4; bit += 1) {
      value = (value << 1) | (vec[nibble * 4 + bit] > 0 ? 1 : 0)
    }
    out += value.toString(16)
  }
  return out
}

function hexToBits(hex) {
  const out = []
  for (const ch of hex) {
    const v = parseInt(ch, 16)
    for (let bit = 3; bit >= 0; bit -= 1) out.push((v >> bit) & 1)
  }
  return out
}

const ANCHOR_STOP = new Set([
  'the', 'and', 'for', 'with', 'free', 'new', 'api', 'app', 'use', 'how', 'not', 'you',
  'all', 'can', 'get', 'via', 'out', 'now', 'one', 'two', 'day', 'week', 'time', 'tool',
  'tools', 'good', 'best', 'top', 'more', 'than', 'this', 'that', 'from', 'about',
])

/** 抽取产品/专有名词锚点（拉丁词，至少 3 字符）。用于跨语言同题判定。 */
export function anchorsOf(tokens) {
  return tokens.filter((token) => /^[a-z][a-z0-9.+-]{2,}$/.test(token) && !ANCHOR_STOP.has(token))
}

/** 两个锚点集合的共同项（不含泛词）。 */
function sharedAnchors(a, b) {
  const setB = new Set(b)
  const out = []
  for (const token of new Set(a)) if (setB.has(token)) out.push(token)
  return out
}

/** SimHash 汉明距离。 */
export function hamming(a, b) {
  if (!a || !b || a.length !== b.length) return 64
  const ba = hexToBits(a)
  const bb = hexToBits(b)
  let diff = 0
  for (let i = 0; i < ba.length; i += 1) if (ba[i] !== bb[i]) diff += 1
  return diff
}

/* ------------------------------------------------------------------ */
/* 分类与评分                                                          */
/* ------------------------------------------------------------------ */

const RULES = [
  {
    key: 'freebie',
    weight: 100,
    patterns: [
      /免费/, /白嫖/, /白给/, /\bfree\b/i, /\bcredits?\b/i, /额度/, /试用/, /\btrial\b/i,
      /优惠/, /折扣/, /兑换/, /兑换码/, /邀请码/, /限免/, /0\s*元/, /送\s*\d/, /赠/, /羊毛/,
      /\bcoupon\b/i, /promo/i, /\$\d+\s*(free|off)/i, /限时/, /白piao/i,
      /抽奖/, /抽个/, /名额/, /中奖/, /开奖/, /领取/, /福利/, /白送/, /免费送/,
    ],
  },
  {
    key: 'model',
    weight: 70,
    patterns: [
      /\bmodels?\b/i, /模型/, /\bgpt-?\d/i, /\bclaude\b/i, /\bgemini\b/i, /\bllama\b/i,
      /\bqwen\b/i, /\bdeepseek\b/i, /\bkimi\b/i, /\bglm\b/i, /\bminimax\b/i, /权重/, /checkpoint/i,
      /benchmark/i, /\bsota\b/i, /参数\s*\d/, /\brelease[ds]?\b/i, /发布/, /上线/, /\bv\d+(\.\d+)?\b/i,
    ],
  },
  {
    key: 'oss',
    weight: 55,
    patterns: [/开源/, /\bopen[- ]?source\b/i, /github\.com/i, /\brepo\b/i, /\bstar\b/i, /\bMIT\b/, /Apache-2/i, /自托管/, /self[- ]?host/i],
  },
  {
    key: 'tool',
    weight: 50,
    patterns: [/工具/, /\btool\b/i, /插件/, /\bcli\b/i, /客户端/, /\bapp\b/i, /桌面/, /\bdesktop\b/i, /\bextension\b/i, /脚本/, /\bbot\b/i, /\bagent\b/i, /工作流/, /workflow/i, /\bcodex\b/i, /\bcursor\b/i],
  },
  {
    key: 'paper',
    weight: 45,
    patterns: [/论文/, /\bpaper\b/i, /arxiv/i, /\bpreprint\b/i, /\bresearch\s+paper\b/i, /\bstudy\s+(finds|shows)\b/i, /\b调研报告\b/],
  },
  {
    key: 'tutorial',
    weight: 35,
    patterns: [/教程/, /指南/, /踩坑/, /实践/, /入门/, /\bhow\s*to\b/i, /tutorial/i, /\bguide\b/i, /从零/, /手把手/],
  },
  {
    key: 'hotspot',
    weight: 40,
    patterns: [/融资/, /收购/, /裁员/, /争议/, /封号/, /封禁/, /政策/, /监管/, /诉讼/, /regulation/i, /lawsuit/i, /acquire/i, /funding/i, /layoff/i],
  },
  {
    key: 'discussion',
    weight: 30,
    patterns: [/求助/, /请问/, /怎么/, /为什么/, /讨论/, /大家/, /有没有/, /遇到过/, /是不是/, /吗[？?]?$/, /？$/, /\?$/, /\bask\b/i, /\bdiscuss/i, /\bquestion\b/i],
  },
]

/** 规则分类：取命中权重最高的类别（freebie 优先）。 */
export function classify(title, summary = '') {
  const text = `${title} ${summary}`.slice(0, 600)
  let best = { key: 'other', weight: 0, hits: 0 }
  for (const rule of RULES) {
    let hits = 0
    for (const pattern of rule.patterns) if (pattern.test(text)) hits += 1
    if (!hits) continue
    const weight = rule.weight + hits * 6
    if (weight > best.weight) best = { key: rule.key, weight, hits }
  }
  return best.key
}

const CATEGORY_BOOST = { freebie: 2.6, model: 1.1, oss: 0.9, tool: 0.9, paper: 0.5, tutorial: 0.3, hotspot: 0.6, discussion: 0, other: 0 }

/** 互动量 → 原始热度。 */
export function engagementRaw(source, engagement = {}) {
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)
  const log = (v) => Math.log1p(Math.max(0, num(v)))
  if (source === 'x') {
    return log(engagement.likes) * 1.0 + log(engagement.replies) * 1.5 + log(engagement.reposts) * 1.2 + log(engagement.views) * 0.25
  }
  if (source === 'reddit') {
    return log(engagement.upvotes) * 1.0 + log(engagement.comments) * 1.6
  }
  if (source === 'linuxdo') {
    return log(engagement.replies) * 1.6 + log(engagement.views) * 0.3 + log(engagement.likes) * 0.8
  }
  if (source === 'aipromonow') {
    // 优惠站没有社区互动，用点赞与「有效」投票作热度代理；「失效」投票只作轻微降权
    return log(engagement.likes) * 1.0 + log(engagement.validVotes) * 1.8 + log(engagement.invalidVotes) * 0.4
  }
  return log(engagement.score)
}

/** 原始热度 → 0..100 展示分（含时效衰减、分类加成、跨源加成）。 */
export function computeScore({ source, engagement, category, postedAt, now = Date.now(), clusterSources = 1 }) {
  const raw = engagementRaw(source, engagement)
  const ageHours = postedAt ? Math.max(0, (now - postedAt) / 3_600_000) : 0
  const decay = Math.exp(-ageHours / 48)
  const boost = CATEGORY_BOOST[category] ?? 0
  const cross = Math.max(0, clusterSources - 1) * 1.6
  const combined = raw * decay + boost + cross
  return Math.round(1000 * (1 - Math.exp(-combined / 6))) / 10
}

/* ------------------------------------------------------------------ */
/* 数据库                                                              */
/* ------------------------------------------------------------------ */

export function openDb(dataDir) {
  mkdirSync(dataDir, { recursive: true })
  const db = new DatabaseSync(join(dataDir, 'intel.db'))
  db.exec(SCHEMA)
  // 旧库兼容：以下列都是后加的，已存在时 ALTER 会抛错，忽略即可
  for (const ddl of [
    'ALTER TABLE items ADD COLUMN tokens TEXT',
    'ALTER TABLE items ADD COLUMN heat REAL',          // 热度（互动 × 时效 × 分类 × 跨源），入库时定格
    'ALTER TABLE items ADD COLUMN obtain TEXT',        // 获取方式，仅 freebie 有值
    'ALTER TABLE items ADD COLUMN ai_keep INTEGER',    // 二审：1 保留 / 0 判否 / NULL 未审
    'ALTER TABLE items ADD COLUMN ai_quality INTEGER', // 二审：1–5 星
    'ALTER TABLE items ADD COLUMN ai_reason TEXT',
    'ALTER TABLE items ADD COLUMN reviewed_at INTEGER',
    'ALTER TABLE items ADD COLUMN score_notes TEXT',   // 分数构成说明（JSON 数组）
    'ALTER TABLE items ADD COLUMN expires_at INTEGER', // 活动/优惠截止时间（aipromonow 专用，其余源为 NULL）
  ]) {
    try { db.exec(ddl) } catch { /* 已存在 */ }
  }
  db.exec('UPDATE items SET heat = score WHERE heat IS NULL')
  db.exec('CREATE INDEX IF NOT EXISTS idx_items_reviewed ON items(reviewed_at)')
  db.exec('CREATE INDEX IF NOT EXISTS idx_items_obtain ON items(obtain)')
  return new Db(db)
}

class Db {
  constructor(db) {
    this.db = db
  }

  close() {
    try { this.db.close() } catch { /* ignore */ }
  }

  /* ---------------- 采集批次 ---------------- */

  startRun(source) {
    const id = sha1(`${source}|${Date.now()}|${Math.random()}`).slice(0, 16)
    this.db.prepare('INSERT INTO runs (id, started_at, source, status) VALUES (?, ?, ?, ?)').run(id, Date.now(), source, 'running')
    return id
  }

  finishRun(id, { source, fetched = 0, inserted = 0, duplicates = 0, errors = null, status = 'ok' }) {
    this.db.prepare('UPDATE runs SET finished_at=?, fetched=?, inserted=?, duplicates=?, errors=?, status=? WHERE id=?')
      .run(Date.now(), fetched, inserted, duplicates, errors ? JSON.stringify(errors) : null, status, id)
    const ok = status === 'ok' || status === 'partial'
    // degraded = 被限流 / 临时降级：既不算成功，也不累加连续失败，避免 429 误触发「源连续失败」告警
    const degraded = status === 'degraded'
    const state = this.db.prepare('SELECT * FROM source_state WHERE source=?').get(source) ?? { consecutive_failures: 0, total_items: 0 }
    this.db.prepare(`INSERT INTO source_state (source, last_run_at, last_ok_at, last_error, consecutive_failures, total_items)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(source) DO UPDATE SET
        last_run_at=excluded.last_run_at,
        last_ok_at=COALESCE(excluded.last_ok_at, source_state.last_ok_at),
        last_error=excluded.last_error,
        consecutive_failures=excluded.consecutive_failures,
        total_items=excluded.total_items`)
      .run(
        source,
        Date.now(),
        ok ? Date.now() : null,
        errors ? String(JSON.stringify(errors)).slice(0, 500) : null,
        ok ? 0 : degraded ? Number(state.consecutive_failures ?? 0) : Number(state.consecutive_failures ?? 0) + 1,
        Number(state.total_items ?? 0) + inserted,
      )
    return id
  }

  /* ---------------- 写入 ---------------- */

  /** 精确重复检查（URL 规范化 + 平台内 id）。 */
  findExact(item) {
    const byUrl = this.db.prepare('SELECT id, cluster_id FROM items WHERE url_key=? LIMIT 1').get(item.url_key)
    if (byUrl) return byUrl
    return this.db.prepare('SELECT id, cluster_id FROM items WHERE source=? AND source_id=? LIMIT 1').get(item.source, item.source_id)
  }

  /** 近似重复检查：标题指纹或词集重合度足够接近。 */
  findNear({ fingerprint, tokens = [], source = null }, { days = 7, excludeId = null } = {}) {
    if (!fingerprint) return null
    const since = Date.now() - days * DAY
    const rows = this.db.prepare('SELECT id, title, fingerprint, tokens, cluster_id, source FROM items WHERE fingerprint IS NOT NULL AND posted_at >= ? ORDER BY posted_at DESC LIMIT 400').all(since)
    const incoming = new Set(tokens)
    const incomingAnchors = anchorsOf(tokens)
    let best = null
    for (const row of rows) {
      if (excludeId && row.id === excludeId) continue
      const distance = hamming(fingerprint, row.fingerprint)
      let score = 0
      let reason = null
      if (distance <= 6) {
        score = 1
        reason = 'simhash'
      } else if (incoming.size >= 4) {
        const otherTokens = safeJson(row.tokens, [])
        const other = new Set(otherTokens)
        if (other.size >= 4) {
          let inter = 0
          for (const token of incoming) if (other.has(token)) inter += 1
          const jaccard = inter / (incoming.size + other.size - inter)
          if (jaccard >= 0.45 && inter >= 5) {
            score = jaccard
            reason = 'jaccard'
          } else if (source && row.source && row.source !== source) {
            // 跨源且跨语言：靠产品名词锚点（如 gpt + plus）
            const shared = sharedAnchors(incomingAnchors, anchorsOf(otherTokens))
            if (shared.length >= 2) {
              score = 0.4 + Math.min(0.2, shared.length * 0.05)
              reason = 'anchors:' + shared.join(',')
            }
          }
        }
      }
      if (score > 0 && (!best || score > best.score)) best = { ...row, score, distance, reason }
    }
    return best
  }

  insertItem(item) {
    const now = Date.now()
    const id = sha1(`${item.source}|${item.source_id}`).slice(0, 20)
    this.db.prepare(`INSERT INTO items
      (id, source, source_id, url, url_key, title, author, summary, category, tags, score, engagement, fingerprint, tokens, cluster_id, posted_at, fetched_at, status, raw, heat, obtain, score_notes, expires_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(
        id, item.source, item.source_id, item.url, item.url_key, item.title, item.author ?? null,
        item.summary ?? null, item.category, JSON.stringify(item.tags ?? []), item.score,
        JSON.stringify(item.engagement ?? {}), item.fingerprint ?? null,
        JSON.stringify((item.tokens ?? []).slice(0, 80)), item.cluster_id ?? null,
        item.posted_at ?? now, now, 'new', item.raw ? JSON.stringify(item.raw).slice(0, 4000) : null,
        item.heat ?? item.score, item.obtain ?? null, JSON.stringify(item.score_notes ?? []),
        item.expires_at ?? null,
      )
    return id
  }

  attachToCluster(itemId, clusterId) {
    this.db.prepare('UPDATE items SET cluster_id=? WHERE id=?').run(clusterId, itemId)
  }

  /* ---------------- 聚类 ---------------- */

  ensureCluster({ title, source }) {
    const id = sha1(`cluster|${title}`).slice(0, 16)
    const existing = this.db.prepare('SELECT * FROM clusters WHERE id=?').get(id)
    if (existing) return existing
    this.db.prepare('INSERT INTO clusters (id, title, sources, item_count, heat, first_seen, last_seen) VALUES (?,?,?,0,0,?,?)')
      .run(id, title.slice(0, 160), JSON.stringify([source]), Date.now(), Date.now())
    return this.db.prepare('SELECT * FROM clusters WHERE id=?').get(id)
  }

  /** 重算某聚类的来源集合、条目数、热度。 */
  refreshCluster(clusterId) {
    if (!clusterId) return null
    const rows = this.db.prepare('SELECT source, score, posted_at FROM items WHERE cluster_id=?').all(clusterId)
    if (!rows.length) {
      this.db.prepare('DELETE FROM clusters WHERE id=?').run(clusterId)
      return null
    }
    const sources = [...new Set(rows.map((r) => r.source))]
    const heat = rows.reduce((sum, r) => sum + Number(r.score ?? 0), 0)
    const first = Math.min(...rows.map((r) => Number(r.posted_at ?? Date.now())))
    const last = Math.max(...rows.map((r) => Number(r.posted_at ?? Date.now())))
    this.db.prepare('UPDATE clusters SET sources=?, item_count=?, heat=?, first_seen=?, last_seen=? WHERE id=?')
      .run(JSON.stringify(sources), rows.length, Math.round(heat * 10) / 10, first, last, clusterId)
    return { id: clusterId, sources, itemCount: rows.length, heat }
  }

  clusterInfo(clusterId) {
    if (!clusterId) return null
    return this.db.prepare('SELECT * FROM clusters WHERE id=?').get(clusterId) ?? null
  }

  /* ---------------- 查询 ---------------- */

  query({ sinceHours = 72, category = null, source = null, q = null, status = null, limit = 100, minScore = 0, sort = 'score', obtain = null, hideRejected = false, hideExpired = true } = {}) {
    const now = Date.now()
    const where = ['posted_at >= ?']
    const params = [now - sinceHours * 3_600_000]
    if (category && category !== 'all') { where.push('category=?'); params.push(category) }
    // obtain 可传单值或数组；用 IN 而不是 COALESCE，才能走 idx_items_obtain
    const obtainList = (Array.isArray(obtain) ? obtain : obtain && obtain !== 'all' ? [obtain] : []).filter((m) => OBTAIN_MODES.includes(m))
    if (obtainList.length) { where.push(`obtain IN (${obtainList.map(() => '?').join(',')})`); params.push(...obtainList) }
    if (hideRejected) where.push('(ai_keep IS NULL OR ai_keep = 1)')
    if (source && source !== 'all') { where.push('source=?'); params.push(source) }
    if (status && status !== 'all') { where.push('status=?'); params.push(status) }
    if (minScore) { where.push('score>=?'); params.push(minScore) }
    if (q) {
      where.push('(title LIKE ? OR summary LIKE ? OR author LIKE ?)')
      const like = `%${q}%`
      params.push(like, like, like)
    }
    // 默认过滤已过截止时间的优惠；另外三源该列为 NULL，不受影响
    if (hideExpired) { where.push('(expires_at IS NULL OR expires_at > ?)'); params.push(now) }
    const order = sort === 'recent' ? 'posted_at DESC' : sort === 'heat' ? 'score DESC' : 'score DESC, posted_at DESC'
    const rows = this.db.prepare(`SELECT * FROM items WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ?`).all(...params, limit)
    return rows.map((row) => {
      const cluster = this.clusterInfo(row.cluster_id)
      return {
        ...row,
        tags: safeJson(row.tags, []),
        engagement: safeJson(row.engagement, {}),
        score_notes: safeJson(row.score_notes, []),
        cluster: cluster ? { id: cluster.id, sources: safeJson(cluster.sources, []), itemCount: cluster.item_count, heat: cluster.heat } : null,
      }
    })
  }

  getItem(id) {
    const row = this.db.prepare('SELECT * FROM items WHERE id=?').get(id)
    if (!row) return null
    return { ...row, tags: safeJson(row.tags, []), engagement: safeJson(row.engagement, {}), cluster: this.clusterInfo(row.cluster_id) }
  }

  mark(id, status) {
    if (!['new', 'read', 'saved', 'ignored'].includes(status)) throw new Error(`非法状态: ${status}`)
    this.db.prepare('UPDATE items SET status=? WHERE id=?').run(status, id)
    return this.getItem(id)
  }

  /* ---------------- 二审（由 Agent 完成） ---------------- */

  /** 待审队列：按热度从高到低，优先审最可能被看到的条目。 */
  reviewQueue({ limit = 30, sinceHours = 168, includeReviewed = false } = {}) {
    const since = Date.now() - sinceHours * 3_600_000
    const where = ['posted_at >= ?']
    if (!includeReviewed) where.push('reviewed_at IS NULL')
    const rows = this.db.prepare(`SELECT id, source, title, summary, url, category, obtain, heat, score
      FROM items WHERE ${where.join(' AND ')} ORDER BY heat DESC, posted_at DESC LIMIT ?`).all(since, Math.min(100, Math.max(1, Number(limit) || 30)))
    const pending = this.db.prepare('SELECT COUNT(*) AS n FROM items WHERE reviewed_at IS NULL AND posted_at >= ?').get(since).n
    return {
      pending,
      items: rows.map((r) => ({ ...r, summary: r.summary ? String(r.summary).slice(0, 400) : null })),
    }
  }

  /**
   * 回填二审结论。二审给出的分类优先于规则分类（规则只在没审时兜底）。
   * obtain 只对 freebie 有意义；二审没给就用规则兜底。
   */
  applyReview(verdicts = []) {
    const out = { applied: 0, missing: [], items: [] }
    const get = this.db.prepare('SELECT * FROM items WHERE id=?')
    const update = this.db.prepare(`UPDATE items SET ai_keep=?, ai_quality=?, ai_reason=?, category=?, obtain=?,
      score=?, score_notes=?, reviewed_at=? WHERE id=?`)
    const touched = new Set()
    for (const v of Array.isArray(verdicts) ? verdicts : []) {
      const row = v && v.id ? get.get(String(v.id)) : null
      if (!row) { out.missing.push(v?.id ?? null); continue }
      const category = CATEGORIES.includes(v.category) ? v.category : row.category
      const obtain = category === 'freebie'
        ? (OBTAIN_MODES.includes(v.obtain) ? v.obtain : (row.obtain ?? guessObtain(row.title, row.summary ?? '')))
        : null
      const keep = v.keep === false || v.keep === 0 || v.keep === 'false' ? 0 : 1
      const q = Number(v.quality)
      const quality = v.quality != null && Number.isFinite(q) ? Math.min(5, Math.max(1, Math.round(q))) : null
      const result = finalScore({
        heat: row.heat ?? row.score, category, obtain, aiKeep: keep, aiQuality: quality,
        title: row.title, summary: row.summary ?? '',
      })
      update.run(keep, quality, v.reason ? String(v.reason).slice(0, 300) : null, category, obtain,
        result.total, JSON.stringify(result.notes), Date.now(), row.id)
      if (row.cluster_id) touched.add(row.cluster_id)
      out.applied += 1
      out.items.push({ id: row.id, title: row.title, category, obtain, keep: Boolean(keep), quality, before: row.score, score: result.total, notes: result.notes })
    }
    for (const clusterId of touched) this.refreshCluster(clusterId)
    return out
  }

  /**
   * 零成本重整：规则改了以后，按当前规则重算历史条目，不需要重新采集。
   *  - 已二审的条目保留二审给的分类与获取方式，只重算分数；
   *  - 未审条目重跑规则分类与获取方式；
   *  - 热度保持入库时的值（互动量是当时的快照，重算没有意义）。
   */
  rescore({ reclassify = true } = {}) {
    const rows = this.db.prepare('SELECT id, title, summary, category, obtain, heat, score, ai_keep, ai_quality, reviewed_at, cluster_id FROM items').all()
    const update = this.db.prepare('UPDATE items SET category=?, obtain=?, score=?, score_notes=? WHERE id=?')
    const report = { scanned: rows.length, changed: 0, recategorized: 0, examples: [] }
    const touched = new Set()
    for (const row of rows) {
      const reviewed = row.reviewed_at != null
      const category = !reviewed && reclassify ? classify(row.title, row.summary ?? '') : row.category
      const obtain = category === 'freebie'
        ? (reviewed && row.obtain ? row.obtain : guessObtain(row.title, row.summary ?? ''))
        : null
      const result = finalScore({
        heat: row.heat ?? row.score, category, obtain, aiKeep: row.ai_keep, aiQuality: row.ai_quality,
        title: row.title, summary: row.summary ?? '',
      })
      if (category === row.category && obtain === row.obtain && result.total === row.score) continue
      update.run(category, obtain, result.total, JSON.stringify(result.notes), row.id)
      report.changed += 1
      if (category !== row.category) report.recategorized += 1
      if (row.cluster_id) touched.add(row.cluster_id)
      if (report.examples.length < 12) {
        report.examples.push({ title: String(row.title).slice(0, 60), category: [row.category, category], obtain: [row.obtain, obtain], score: [row.score, result.total] })
      }
    }
    for (const clusterId of touched) this.refreshCluster(clusterId)
    return report
  }

  stats({ sinceHours = 72 } = {}) {
    const since = Date.now() - sinceHours * 3_600_000
    const total = this.db.prepare('SELECT COUNT(*) AS n FROM items WHERE posted_at>=?').get(since).n
    const byCategory = this.db.prepare('SELECT category, COUNT(*) AS n FROM items WHERE posted_at>=? GROUP BY category ORDER BY n DESC').all(since)
    const bySource = this.db.prepare('SELECT source, COUNT(*) AS n, ROUND(AVG(score),1) AS avg_score FROM items WHERE posted_at>=? GROUP BY source').all(since)
    const timeline = this.db.prepare(`SELECT (posted_at/3600000)*3600000 AS bucket, source, COUNT(*) AS n
      FROM items WHERE posted_at>=? GROUP BY bucket, source ORDER BY bucket ASC`).all(since)
    const clusters = this.db.prepare('SELECT COUNT(*) AS n FROM clusters WHERE last_seen>=?').get(since).n
    const crossSource = this.db.prepare('SELECT COUNT(*) AS n FROM clusters WHERE last_seen>=? AND item_count>1 AND json_array_length(sources)>1').get(since).n
    const sources = this.db.prepare('SELECT * FROM source_state').all()
    const runs = this.db.prepare('SELECT * FROM runs ORDER BY started_at DESC LIMIT 20').all()
    const unread = this.db.prepare("SELECT COUNT(*) AS n FROM items WHERE posted_at>=? AND status='new'").get(since).n
    return { total, unread, clusters, crossSource, byCategory, bySource, timeline, sources, runs, sinceHours }
  }

  /* ---------------- 告警 ---------------- */

  addAlert({ kind, severity, source = null, itemId = null, message }) {
    const id = sha1(`${kind}|${source ?? ''}|${itemId ?? ''}|${message}`).slice(0, 16)
    const existing = this.db.prepare('SELECT id, acked_at FROM alerts WHERE id=?').get(id)
    if (existing) return { id, deduped: true }
    this.db.prepare('INSERT INTO alerts (id, kind, severity, source, item_id, message, created_at) VALUES (?,?,?,?,?,?,?)')
      .run(id, kind, severity, source, itemId, message, Date.now())
    return { id, deduped: false }
  }

  listAlerts({ includeAcked = false, limit = 50 } = {}) {
    const where = includeAcked ? '' : 'WHERE acked_at IS NULL'
    return this.db.prepare(`SELECT * FROM alerts ${where} ORDER BY created_at DESC LIMIT ?`).all(limit)
  }

  ackAlert(id) {
    this.db.prepare('UPDATE alerts SET acked_at=? WHERE id=?').run(Date.now(), id)
    return { ok: true }
  }

  /* ---------------- 维护 ---------------- */

  prune({ keepDays = 30 } = {}) {
    const cutoff = Date.now() - keepDays * DAY
    const before = this.db.prepare('SELECT COUNT(*) AS n FROM items').get().n
    this.db.prepare('DELETE FROM items WHERE posted_at < ? AND status != ?').run(cutoff, 'saved')
    this.db.prepare('DELETE FROM clusters WHERE last_seen < ?').run(cutoff)
    this.db.prepare('DELETE FROM runs WHERE started_at < ?').run(Date.now() - 14 * DAY)
    const after = this.db.prepare('SELECT COUNT(*) AS n FROM items').get().n
    return { removed: before - after, kept: after, keepDays }
  }
}

function safeJson(value, fallback) {
  if (value == null) return fallback
  try { return JSON.parse(value) } catch { return fallback }
}
