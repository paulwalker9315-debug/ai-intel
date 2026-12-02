/**
 * aipromonow.com（AI 优惠雷达）采集器。
 *
 * 与另外三源（x / reddit / linuxdo）不同：这个站不需要浏览器登录，服务端可直接抓，
 * 因此采集放在插件进程内做，而不是让 Agent 用 Browser* 逐页读。好处是解析逻辑只有一份。
 *
 * 两条通道，自动择一（2026-11-26 本机实测）：
 *  - 官方 API：https://api.aipromonow.com，Bearer key，1000 次/天。配置了 key 就走它。
 *  - 网页 RSC：curl/fetch 直连 200（无需登录、无需代理）。Next.js 把数据塞在
 *    `self.__next_f.push([1,"..."])` 的流式载荷里，`initialItems` / `providers` 就是列表。
 *
 * 三条数据线：
 *  - deals      /deals?page=N          优惠与免费额度，24 条/页，共 18 页
 *  - checkins   /checkin               签到领 Token，16 条，只有 JSON-LD 的 name+url
 *  - freeModels /free-gpt-token-api    免费 API 中转站目录，字段最全
 *
 * 两条必须遵守的规则：
 *  1. status 不是 live/verified 的一律丢弃——站点约三成条目已失效，不筛会让库变噪音。
 *  2. freeModels 的 provider.token 是公开中转站密钥，**绝不写入情报库**（raw 用白名单）。
 */

const WEB = 'https://www.aipromonow.com'
const API = 'https://api.aipromonow.com'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

/** 站点里「仍在架」的状态值。failed 表示已失效/已结束。 */
const LIVE_STATUS = new Set(['live', 'verified'])

/** deals 列表按 updatedAt 倒序，18 页是当前上限。 */
const MAX_DEAL_PAGES = 18

const DAY = 86_400_000

/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */

async function request(url, { apiKey = null, timeoutMs = 20_000 } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const headers = {
      'user-agent': UA,
      'accept-language': 'zh-CN,zh;q=0.9,en;q=0.6',
      accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
    }
    if (apiKey) headers.authorization = `Bearer ${apiKey}`
    const res = await fetch(url, { headers, signal: controller.signal, redirect: 'follow' })
    const text = await res.text()
    if (!res.ok) {
      const error = new Error(`HTTP ${res.status} ${url}`)
      error.status = res.status
      error.body = text.slice(0, 240)
      throw error
    }
    return text
  } finally {
    clearTimeout(timer)
  }
}

/** API 返回形态未在文档里写死，兼容常见包裹。 */
function pickList(json) {
  if (Array.isArray(json)) return json
  if (!json || typeof json !== 'object') return []
  for (const key of ['items', 'data', 'deals', 'promos', 'results', 'list', 'providers', 'checkins']) {
    const value = json[key]
    if (Array.isArray(value)) return value
    if (Array.isArray(value?.items)) return value.items
  }
  return []
}

/* ------------------------------------------------------------------ */
/* 解析：Next.js RSC 载荷                                              */
/* ------------------------------------------------------------------ */

/** 把 `self.__next_f.push([1,"..."])` 的片段按序拼回 RSC 流。 */
export function nextStream(html) {
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g
  const parts = []
  let match
  while ((match = re.exec(html))) {
    try {
      parts.push(JSON.parse(match[1]))
    } catch {
      /* 单个坏块不影响整体 */
    }
  }
  return parts.join('')
}

/**
 * 从 RSC 流里取出某个键对应的 JSON 数组。
 * 用括号匹配而不是正则，避免嵌套数组/字符串里的 `]` 把结构切坏。
 */
export function extractArray(stream, key) {
  const out = []
  const needle = `"${key}":`
  let from = 0
  for (;;) {
    const at = stream.indexOf(needle, from)
    if (at < 0) break
    let i = at + needle.length
    while (i < stream.length && /\s/.test(stream[i])) i += 1
    if (stream[i] !== '[') {
      from = at + 1
      continue
    }
    let depth = 0
    let inStr = false
    let esc = false
    let closed = false
    for (let j = i; j < stream.length; j += 1) {
      const ch = stream[j]
      if (esc) { esc = false; continue }
      if (ch === '\\') { esc = true; continue }
      if (ch === '"') { inStr = !inStr; continue }
      if (inStr) continue
      if (ch === '[') depth += 1
      else if (ch === ']') {
        depth -= 1
        if (depth === 0) {
          try {
            const arr = JSON.parse(stream.slice(i, j + 1))
            if (Array.isArray(arr)) out.push(...arr)
          } catch {
            /* 结构不完整就跳过这一段 */
          }
          from = j + 1
          closed = true
          break
        }
      }
    }
    if (!closed) from = at + 1
  }
  return out
}

/** 提取页面里的 JSON-LD 块（已解析）。 */
export function extractLd(html) {
  const out = []
  const re = /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
  let match
  while ((match = re.exec(html))) {
    try {
      const parsed = JSON.parse(match[1])
      if (Array.isArray(parsed)) out.push(...parsed)
      else out.push(parsed)
    } catch {
      /* 坏 JSON-LD 忽略 */
    }
  }
  return out
}

/** 收集所有 ItemList 里的条目（JSON-LD 兜底路径，只有 name/url）。 */
function ldItems(html) {
  const out = []
  for (const block of extractLd(html)) {
    const lists = [block?.mainEntity, block].filter(Boolean)
    for (const holder of lists) {
      if (String(holder['@type'] ?? '').includes('ItemList') && Array.isArray(holder.itemListElement)) {
        out.push(...holder.itemListElement)
      }
    }
  }
  return out
}

/* ------------------------------------------------------------------ */
/* 采集：三条数据线                                                    */
/* ------------------------------------------------------------------ */

function slugFromUrl(raw) {
  try {
    const url = new URL(raw)
    const seg = url.pathname.split('/').filter(Boolean)
    return seg.length ? seg[seg.length - 1] : null
  } catch {
    return null
  }
}

async function fetchDealCards({ apiKey, page }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/deals?locale=zh&page=${page}`, { apiKey }))
    return pickList(json).map((row) => row.card ?? row)
  }
  const html = await request(`${WEB}/deals?page=${page}`)
  const cards = extractArray(nextStream(html), 'initialItems').map((row) => row.card ?? row)
  if (cards.length) return cards
  // RSC 结构变了才走这里：只有标题与链接，字段质量降级但不断流
  return ldItems(html).map((li) => ({ title: li.name, url: li.url, slug: slugFromUrl(li.url ?? '') }))
}

async function fetchCheckinEntries({ apiKey }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/checkins?locale=zh`, { apiKey }))
    return pickList(json).map((row) => row.card ?? row)
  }
  const html = await request(`${WEB}/checkin`)
  return ldItems(html).filter((li) => li?.name && li?.url)
}

async function fetchFreeModelProviders({ apiKey }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/mp/free-models?locale=zh`, { apiKey }))
    return pickList(json).map((row) => row.provider ?? row)
  }
  const html = await request(`${WEB}/free-gpt-token-api`)
  return extractArray(nextStream(html), 'providers')
}

/* ------------------------------------------------------------------ */
/* 映射：站点条目 → 情报库条目                                          */
/* ------------------------------------------------------------------ */

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0)

/**
 * 领取方式精确判定（比关键词兜底准，因为这个源自带 eligibility / benefitDuration）。
 * 顺序与 judge.guessObtain 一致：抽奖 > 试用 > 有条件 > 付费 > 直接可领。
 */
export function judgeObtain(card = {}) {
  const eligibility = String(card.eligibility ?? '')
  const text = [card.title, card.offerSummary, card.offerValue, card.benefitDuration, card.applicablePlans]
    .filter(Boolean)
    .join(' ')

  if (/抽奖|抽取|随机送|名额|摇号|开奖|锦鲤|抽\s*\d+\s*(份|个|名|位)/.test(text)) return 'lottery'
  if (/试用|体验期|体验卡|首月|免费\s*\d+\s*天|\d+\s*天免费|\btrial\b/i.test(text)) return 'trial'
  if (/邀请|实名|认证|绑定|绑卡|首单|下单|充值|注册|登录|学生|教师|申请|提交|上传/.test(eligibility)) return 'conditional'

  const freeHint = /免费|白嫖|白送|赠送|送\s*\d|\bfree\b/i.test(text)
  const paidHint = /折扣|折|立减|半价|优惠码|降价|\boff\b|\d+\s*%\s*off/i.test(text)
  if (paidHint && !freeHint) return 'paid'
  return 'free'
}

/** 截止时间：claimDeadline 是「当天仍可领」，按北京时间当日 23:59 收尾。 */
export function resolveExpiry(card = {}) {
  for (const value of [card.claimDeadline, card.closesAt, card.expiresAt, card.tokenExpiresAt]) {
    const raw = String(value ?? '').trim()
    if (!raw) continue
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    const parsed = Date.parse(dateOnly ? `${raw}T23:59:59+08:00` : raw)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function toDealItem(card = {}) {
  const slug = card.slug || (card.url ? slugFromUrl(card.url) : null)
  const title = String(card.title ?? '').trim()
  if (!title) return null
  const url = slug ? `${WEB}/promos/${slug}` : String(card.url ?? '').trim()
  if (!url) return null

  const parts = []
  if (card.offerSummary) parts.push(String(card.offerSummary))
  if (card.eligibility) parts.push(`资格：${String(card.eligibility)}`)
  if (card.benefitDuration) parts.push(`有效期：${String(card.benefitDuration)}`)
  if (card.code) parts.push(`优惠码：${String(card.code)}`)

  const tags = Array.isArray(card.tags) ? card.tags.map(String).slice(0, 10) : []
  if (card.isFlash && !tags.includes('限时')) tags.push('限时')

  return {
    source_id: String(card.id ?? slug ?? url),
    url,
    title,
    summary: parts.join('；').slice(0, 500) || null,
    category: 'freebie',
    obtain: judgeObtain(card),
    tags,
    posted_at: card.updatedAt ?? card.createdAt ?? card.confirmedAt ?? card.startsAt ?? null,
    expires_at: resolveExpiry(card),
    engagement: {
      likes: num(card.likes),
      validVotes: num(card.validVotes),
      invalidVotes: num(card.invalidVotes),
    },
    raw: {
      kind: 'deal',
      slug,
      status: card.status ?? null,
      code: card.code || null,
      claimUrl: card.claimUrl || null,
      sourceUrl: card.sourceUrl || null,
      eligibility: card.eligibility || null,
      applicablePlans: card.applicablePlans || null,
      benefitDuration: card.benefitDuration || null,
      renewalTerms: card.renewalTerms || null,
      offerValue: card.offerValue || null,
      referencePrice: card.referencePrice || null,
      claimDeadline: card.claimDeadline || null,
      closesAt: card.closesAt || null,
      startsAt: card.startsAt || null,
      expiresAt: card.expiresAt || null,
      isFlash: Boolean(card.isFlash),
      updatedAt: card.updatedAt || null,
      createdAt: card.createdAt || null,
    },
  }
}

function toCheckinItem(entry = {}) {
  const title = String(entry.name ?? entry.title ?? '').trim()
  const url = String(entry.url ?? entry.claimUrl ?? '').trim()
  if (!title || !url) return null
  const slug = entry.slug || slugFromUrl(url) || title
  const monthly = /每月|monthly/i.test(title)
  // 「每月登录」这类要先登录才有 → 有条件；「每日签到」点一下就有
  const loginOnly = /登录|login/i.test(title) && !/签到|check-?in/i.test(title)

  return {
    source_id: `checkin:${slug}`,
    url,
    title,
    summary: entry.description ? String(entry.description).slice(0, 400) : null,
    category: 'freebie',
    obtain: loginOnly ? 'conditional' : 'free',
    tags: ['签到', monthly ? '每月' : '每日'],
    posted_at: entry.updatedAt ?? entry.createdAt ?? null,
    expires_at: resolveExpiry(entry),
    engagement: {},
    raw: { kind: 'checkin', slug, frequency: monthly ? 'monthly' : 'daily' },
  }
}

function toFreeModelItem(provider = {}) {
  const title = String(provider.name ?? '').trim()
  if (!title) return null
  const id = String(provider.id ?? title)
  const available = /available|ok|live|normal/i.test(String(provider.status ?? ''))
  const models = Array.isArray(provider.models) ? provider.models.map(String) : []

  return {
    source_id: `freeapi:${id}`,
    url: `${WEB}/free-gpt-token-api?provider=${encodeURIComponent(id)}`,
    title,
    summary: [provider.description, provider.modelCount ? `${provider.modelCount} 个模型` : null]
      .filter(Boolean).join(' · ').slice(0, 400) || null,
    category: 'freebie',
    obtain: available ? 'free' : 'conditional',
    tags: ['免费API', ...models.slice(0, 4)],
    posted_at: provider.updatedAt ?? provider.createdAt ?? null,
    expires_at: resolveExpiry(provider),
    engagement: {},
    // 白名单：provider.token 是公开中转站密钥，绝不可落库
    raw: {
      kind: 'free-model',
      baseUrl: provider.baseUrl ?? null,
      status: provider.status ?? null,
      statusMessage: provider.statusMessage ?? null,
      modelCount: provider.modelCount ?? null,
      models: models.slice(0, 20),
      latencyMs: provider.latencyMs ?? null,
      lastAvailableAt: provider.lastAvailableAt ?? null,
      unavailableSince: provider.unavailableSince ?? null,
    },
  }
}

/* ------------------------------------------------------------------ */
/* 主入口                                                              */
/* ------------------------------------------------------------------ */

/**
 * 采集一轮。
 * @param {object} options
 * @param {string[]} options.kinds     要抓的数据线：deals / checkins / free-models
 * @param {number}   options.pages     deals 抓几页（1–18，默认 3）
 * @param {number}   options.sinceDays 只要最近 N 天更新的（可选，用于早停）
 * @param {string}   options.apiKey    官方 API 密钥；给了就走 API 通道
 */
export async function collectAipromonow({ kinds = ['deals'], pages = 3, sinceDays = null, apiKey = null } = {}) {
  const wanted = new Set((Array.isArray(kinds) ? kinds : [kinds]).map(String))
  const channel = apiKey ? 'api' : 'html'
  const result = {
    channel,
    kinds: [...wanted],
    items: [],
    stats: { fetched: 0, kept: 0, skipped: { status: 0, expired: 0, old: 0, invalid: 0, duplicate: 0 } },
    errors: [],
  }

  const sinceMs = sinceDays && Number(sinceDays) > 0 ? Number(sinceDays) * DAY : null
  const now = Date.now()
  const seen = new Set()

  const push = (item) => {
    if (!item) { result.stats.skipped.invalid += 1; return }
    if (seen.has(item.source_id)) { result.stats.skipped.duplicate += 1; return }
    seen.add(item.source_id)
    if (item.expires_at && item.expires_at < now) { result.stats.skipped.expired += 1; return }
    if (sinceMs && item.posted_at) {
      const at = typeof item.posted_at === 'number' ? item.posted_at : Date.parse(String(item.posted_at))
      if (Number.isFinite(at) && now - at > sinceMs) { result.stats.skipped.old += 1; return }
    }
    result.items.push(item)
    result.stats.kept += 1
  }

  /* --- deals --- */
  if (wanted.has('deals')) {
    const maxPage = Math.max(1, Math.min(MAX_DEAL_PAGES, Number(pages) || 3))
    for (let page = 1; page <= maxPage; page += 1) {
      let cards
      try {
        cards = await fetchDealCards({ apiKey, page })
      } catch (error) {
        result.errors.push({ kind: 'deals', page, reason: String(error?.message ?? error) })
        break
      }
      if (!cards.length) break
      result.stats.fetched += cards.length

      for (const card of cards) {
        const status = String(card?.status ?? '').toLowerCase()
        // 没有 status 字段时（JSON-LD 兜底路径）不按状态过滤，只靠截止时间
        if (status && !LIVE_STATUS.has(status)) { result.stats.skipped.status += 1; continue }
        push(toDealItem(card))
      }

      // 列表按 updatedAt 倒序：本页最老一条都已超窗，后面只会更老
      if (sinceMs) {
        const stamps = cards
          .map((c) => Date.parse(String(c.updatedAt ?? c.createdAt ?? '')))
          .filter((t) => Number.isFinite(t))
        if (stamps.length && now - Math.min(...stamps) > sinceMs) break
      }
    }
  }

  /* --- checkins --- */
  if (wanted.has('checkins')) {
    try {
      const entries = await fetchCheckinEntries({ apiKey })
      result.stats.fetched += entries.length
      for (const entry of entries) push(toCheckinItem(entry))
    } catch (error) {
      result.errors.push({ kind: 'checkins', reason: String(error?.message ?? error) })
    }
  }

  /* --- free-models --- */
  if (wanted.has('free-models') || wanted.has('freeModels')) {
    try {
      const providers = await fetchFreeModelProviders({ apiKey })
      result.stats.fetched += providers.length
      for (const provider of providers) push(toFreeModelItem(provider))
    } catch (error) {
      result.errors.push({ kind: 'free-models', reason: String(error?.message ?? error) })
    }
  }

  return result
}
