/**
 * 入库流水线：规范化 → 去重 → 聚类 → 分类 → 评分 → 告警。
 *
 * 调用方（Agent）只需给出「源 + 平台内 id + 链接 + 标题」，其余由这里统一处理，
 * 保证不同轮次、不同源的判定标准一致。
 */
import {
  classify,
  computeScore,
  hamming,
  normalizeUrl,
  simhash64,
  tokenizeTitle,
} from './db.mjs'
import { sourceMeta } from './sources.mjs'
import { CLEAN_OBTAIN, OBTAIN_MODES, finalScore, guessObtain } from './judge.mjs'

const HOUR = 3_600_000

/** 从任意形态的 URL 里猜出源内 id（Agent 没给 source_id 时的兜底）。 */
function deriveSourceId(source, url) {
  const raw = String(url ?? '')
  try {
    const u = new URL(raw)
    if (source === 'reddit') {
      const m = u.pathname.match(/\/comments\/([a-z0-9]+)/i)
      if (m) return m[1]
      const seg = u.pathname.split('/').filter(Boolean).pop()
      if (seg) return seg
    }
    if (source === 'linuxdo') {
      const m = u.pathname.match(/\/t\/(?:[^/]+\/)?(\d+)/)
      if (m) return m[1]
    }
    if (source === 'x') {
      const m = u.pathname.match(/\/status\/(\d+)/)
      if (m) return m[1]
    }
    if (source === 'aipromonow') {
      // /promos/<slug> 与 /checkin/<slug> 的 slug 就是站内唯一 id
      const m = u.pathname.match(/\/(?:promos|checkin)\/([^/]+)/)
      if (m) return m[1]
      const provider = u.searchParams.get('provider')
      if (provider) return `freeapi:${provider}`
    }
  } catch {
    /* 落到 hash */
  }
  return `url:${normalizeUrl(raw)}`
}

function normalizeEngagement(source, engagement = {}) {
  const pick = (...keys) => {
    for (const key of keys) {
      const value = engagement[key]
      if (Number.isFinite(Number(value))) return Number(value)
    }
    return 0
  }
  if (source === 'x') {
    return {
      likes: pick('likes', 'favorites', 'like_count'),
      replies: pick('replies', 'reply_count'),
      reposts: pick('reposts', 'retweets', 'retweet_count'),
      views: pick('views', 'view_count', 'impressions'),
    }
  }
  if (source === 'reddit') {
    return {
      upvotes: pick('upvotes', 'score', 'ups'),
      comments: pick('comments', 'num_comments'),
      ratio: pick('upvote_ratio'),
    }
  }
  if (source === 'linuxdo') {
    return {
      replies: pick('replies', 'posts_count'),
      views: pick('views', 'views_count'),
      likes: pick('likes', 'like_count'),
    }
  }
  if (source === 'aipromonow') {
    // 优惠站没有社区互动，用「点赞 / 有效投票」当热度代理
    return {
      likes: pick('likes'),
      validVotes: pick('validVotes', 'valid_votes'),
      invalidVotes: pick('invalidVotes', 'invalid_votes'),
    }
  }
  return { score: pick('score') }
}

function normalizePostedAt(value) {
  if (value == null) return Date.now()
  if (typeof value === 'number') return value < 1e12 ? Math.round(value * 1000) : Math.round(value)
  const parsed = Date.parse(String(value))
  return Number.isFinite(parsed) ? parsed : Date.now()
}

/**
 * 批量入库。
 * @returns {{inserted:number, duplicates:number, merged:number, items:Array}}
 */
export function ingestBatch(db, { source, items = [], runId = null, fetchStatus = 'ok', fetchError = null }) {
  const meta = sourceMeta(source)
  const report = { source, fetched: items.length, inserted: 0, duplicates: 0, merged: 0, items: [], errors: [], fetchStatus }
  const now = Date.now()

  for (const input of items) {
    try {
      const url = String(input.url ?? '').trim()
      const title = String(input.title ?? '').trim()
      if (!title) { report.errors.push({ reason: 'empty_title', url }); continue }
      if (!url) { report.errors.push({ reason: 'empty_url', title: title.slice(0, 60) }); continue }

      const urlKey = normalizeUrl(url)
      const sourceId = String(input.source_id ?? input.sourceId ?? deriveSourceId(source, url))
      const tokens = tokenizeTitle(title)
      const fingerprint = simhash64(tokens)
      const postedAt = normalizePostedAt(input.posted_at ?? input.postedAt ?? input.created_at)
      const engagement = normalizeEngagement(source, input.engagement ?? input.metrics ?? input)

      const candidate = { source, source_id: sourceId, url, url_key: urlKey, fingerprint }

      /* 1) 精确重复：同链接或同平台 id */
      const exact = db.findExact(candidate)
      if (exact) {
        report.duplicates += 1
        continue
      }

      /* 2) 近似重复：标题指纹接近，或词集重合度足够高（中文词序不同） */
      const near = db.findNear({ fingerprint, tokens, source }, { days: 7 })
      let clusterId = null
      if (near) {
        clusterId = near.cluster_id
        if (!clusterId) {
          const cluster = db.ensureCluster({ title: near.title, source: near.source })
          clusterId = cluster.id
          db.attachToCluster(near.id, clusterId)
        }
        report.merged += 1
      } else {
        const cluster = db.ensureCluster({ title, source })
        clusterId = cluster.id
      }

      const clusterBefore = db.clusterInfo(clusterId)
      const clusterSources = clusterBefore ? Math.max(1, safe(jsonParse, clusterBefore.sources, []).length) : 1

      const category = input.category && input.category !== 'other'
        ? String(input.category)
        : classify(title, input.summary ?? '')

      // 热度：互动 × 时效 × 分类 × 跨源，入库时定格
      const heat = computeScore({
        source,
        engagement,
        category,
        postedAt,
        now,
        clusterSources,
      })
      // 采集器能给出精确判定时优先用它（aipromonow 自带 eligibility / benefitDuration），
      // 否则退回关键词兜底
      const obtain = category === 'freebie'
        ? (OBTAIN_MODES.includes(input.obtain) ? input.obtain : guessObtain(title, input.summary ?? ''))
        : null
      const judged = finalScore({ heat, category, obtain, title, summary: input.summary ?? '' })
      const score = judged.total

      const id = db.insertItem({
        source,
        source_id: sourceId,
        url,
        url_key: urlKey,
        title,
        author: input.author ?? input.user ?? null,
        summary: input.summary ?? input.text ?? null,
        category,
        tags: Array.isArray(input.tags) ? input.tags.slice(0, 12) : [],
        score,
        heat,
        obtain,
        score_notes: judged.notes,
        engagement,
        fingerprint,
        tokens: tokens.slice(0, 80),
        cluster_id: clusterId,
        posted_at: postedAt,
        expires_at: Number.isFinite(Number(input.expires_at ?? input.expiresAt))
          ? Number(input.expires_at ?? input.expiresAt)
          : null,
        raw: input.raw ?? null,
      })

      db.refreshCluster(clusterId)
      report.inserted += 1
      report.items.push({ id, title, category, obtain, heat, score, clusterId, notes: judged.notes })
    } catch (error) {
      report.errors.push({ reason: String(error?.message ?? error), title: String(input?.title ?? '').slice(0, 60) })
    }
  }

  if (runId) {
    // 采集端报告的状态优先：限流记 degraded（不累加连续失败），被拦/解析失败记 failed
    let status
    if (fetchStatus === 'rate_limited') status = 'degraded'
    else if (fetchStatus === 'failed' && !report.inserted) status = 'failed'
    else if (report.errors.length && !report.inserted) status = 'failed'
    else if (report.errors.length || fetchStatus === 'failed') status = 'partial'
    else status = 'ok'
    const errors = [...report.errors]
    if (fetchError) errors.unshift({ reason: `${fetchStatus}: ${String(fetchError).slice(0, 200)}` })
    db.finishRun(runId, {
      source,
      fetched: report.fetched,
      inserted: report.inserted,
      duplicates: report.duplicates + report.merged,
      errors: errors.length ? errors : null,
      status,
    })
    report.runStatus = status
  }

  return report
}

function jsonParse(text) {
  try { return JSON.parse(text) } catch { return [] }
}

function safe(fn, value, fallback) {
  try { const out = fn(value); return Array.isArray(out) ? out : fallback } catch { return fallback }
}

/* ------------------------------------------------------------------ */
/* 告警                                                                */
/* ------------------------------------------------------------------ */

/**
 * 评估告警。返回本轮**新产生**的告警（已存在的按内容去重）。
 * 规则与阈值集中在这里，面板与 MCP 工具共用。
 */
export function evaluateAlerts(db, { staleHours = 18, freebieScore = 55, surgeSources = 3 } = {}) {
  const createdAt = []
  const push = (alert) => {
    const result = db.addAlert(alert)
    if (!result.deduped) createdAt.push({ id: result.id, ...alert })
  }

  /* 1) 源连续失败 */
  for (const state of db.db.prepare('SELECT * FROM source_state').all()) {
    if (Number(state.consecutive_failures) >= 3) {
      push({
        kind: 'source_failed',
        severity: 'critical',
        source: state.source,
        message: `${sourceMeta(state.source).label} 连续 ${state.consecutive_failures} 次采集失败：${String(state.last_error ?? '').slice(0, 160)}`,
      })
    }
  }

  /* 2) 断流：超过 staleHours 没有成功采集 */
  for (const state of db.db.prepare('SELECT * FROM source_state').all()) {
    const lastOk = Number(state.last_ok_at ?? 0)
    if (lastOk && Date.now() - lastOk > staleHours * HOUR) {
      push({
        kind: 'stale_source',
        severity: 'warning',
        source: state.source,
        message: `${sourceMeta(state.source).label} 已 ${Math.round((Date.now() - lastOk) / HOUR)} 小时没有成功采集`,
      })
    }
  }

  /* 3) 免费福利：高分免费条目值得立刻看 */
  // 只对「真福利」告警：抽奖 / 试用 / 推广 / 付费不打扰；二审判否的不提醒
  const clean = CLEAN_OBTAIN.map((m) => `'${m}'`).join(',')
  const freebies = db.db.prepare(`SELECT id, title, score, source FROM items
    WHERE category='freebie' AND obtain IN (${clean}) AND (ai_keep IS NULL OR ai_keep = 1)
      AND score >= ? AND posted_at >= ? AND status='new'
    ORDER BY score DESC LIMIT 5`).all(freebieScore, Date.now() - 24 * HOUR)
  for (const row of freebies) {
    push({
      kind: 'freebie',
      severity: 'info',
      source: row.source,
      itemId: row.id,
      message: `新免费福利（${row.score} 分）：${String(row.title).slice(0, 80)}`,
    })
  }

  /* 4) 跨源热议：同一聚类在多个源同时出现 */
  const surges = db.db.prepare(`SELECT id, title, sources, item_count, heat FROM clusters
    WHERE last_seen >= ? AND item_count >= 2`).all(Date.now() - 12 * HOUR)
  for (const cluster of surges) {
    const sources = safe(jsonParse, cluster.sources, [])
    if (sources.length >= surgeSources) {
      push({
        kind: 'cross_source_surge',
        severity: 'info',
        message: `${sources.length} 个源同时讨论：${String(cluster.title).slice(0, 70)}`,
      })
    }
  }

  /* 5) 本轮零产出（只在该源本应采集时提示，避免误报） */
  const recentRuns = db.db.prepare(`SELECT * FROM runs WHERE started_at >= ? ORDER BY started_at DESC`).all(Date.now() - 2 * HOUR)
  const bySource = new Map()
  for (const run of recentRuns) {
    if (!bySource.has(run.source)) bySource.set(run.source, [])
    bySource.get(run.source).push(run)
  }
  for (const [source, runs] of bySource) {
    const failed = runs.filter((r) => r.status === 'failed')
    if (failed.length >= 2 && failed.length === runs.length) {
      push({
        kind: 'zero_yield',
        severity: 'warning',
        source,
        message: `${sourceMeta(source).label} 最近 ${runs.length} 轮全部无产出，可能被拦截或选择器失效`,
      })
    }
  }

  return createdAt
}

/** 跨源聚类明细（面板「同一件事的几个来源」）。 */
export function clusterMembers(db, clusterId) {
  return db.db.prepare('SELECT id, source, title, url, score, posted_at FROM items WHERE cluster_id=? ORDER BY score DESC').all(clusterId)
}

export { hamming }
