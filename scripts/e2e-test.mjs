/**
 * 端到端验证：真实 LINUX DO 数据入库 → 去重 → 近似去重 → 分类 → 评分 → 查询。
 * 用法：node scripts/e2e-test.mjs [port]
 */
const PORT = Number(process.argv[2] || 41373)
const BASE = `http://127.0.0.1:${PORT}`

async function rpc(method, args = {}) {
  const response = await fetch(`${BASE}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ method, args }),
  })
  const payload = await response.json()
  if (!payload.ok) throw new Error(`${method}: ${payload.error}`)
  return payload.result
}

const REAL = [
  { source_id: '3213925', url: 'https://linux.do/t/3213925', title: '有人在 Hermes Agent 上遇到过推送思考链的问题吗？', author: 'zzzwh', posted_at: '2026-11-20T23:40:02.448Z', engagement: { replies: 3, views: 58, likes: 1 } },
  { source_id: '3207584', url: 'https://linux.do/t/3207584', title: 'GPT Plus 没有 5 小时限额的周限账号是纯看运气的吗', author: 'fengfeng16', posted_at: '2026-11-20T01:39:57.066Z', engagement: { replies: 21, views: 718, likes: 24 } },
  { source_id: '3208330', url: 'https://linux.do/t/3208330', title: '【46周】周五了来点轻松的，抽个 Premium 名额', author: 'neo', posted_at: '2026-11-20T03:07:50.301Z', engagement: { replies: 1064, views: 3900, likes: 562 } },
  { source_id: '3203961', url: 'https://linux.do/t/3203961', title: '做了一个更契合原版 Antigravity 的增强插件', author: 'HitoriBocchi', posted_at: '2026-11-19T08:40:47.370Z', engagement: { replies: 25, views: 985, likes: 69 } },
  { source_id: '2603032', url: 'https://linux.do/t/2603032', title: '电纸书低成本翻页器教程', author: 'Reno', posted_at: '2026-07-17T06:34:21.553Z', engagement: { replies: 25, views: 573, likes: 28 } },
  { source_id: '3210784', url: 'https://linux.do/t/3210784', title: '[开源推广] OhMyShot：macOS 原生截图 / 录屏 / OCR 工具，CleanShot X 的开源平替', author: 'Morax', posted_at: '2026-11-20T07:40:09.815Z', engagement: { replies: 22, views: 176, likes: 19 } },
  { source_id: '3213921', url: 'https://linux.do/t/3213921', title: 'codex风控', author: 'nb666', posted_at: '2026-11-20T23:34:20.168Z', engagement: { replies: 5, views: 158, likes: 0 } },
  { source_id: '3213556', url: 'https://linux.do/t/3213556', title: '半夜不睡觉研究注册谷歌号', author: '_Luna', posted_at: '2026-11-20T17:04:32.218Z', engagement: { replies: 19, views: 810, likes: 7 } },
]

function show(title, value) {
  console.log(`\n=== ${title} ===`)
  console.log(JSON.stringify(value, null, 2))
}

const first = await rpc('intel.ingest', { source: 'linuxdo', items: REAL })
show('第 1 轮（8 条真实数据）', { fetched: first.fetched, inserted: first.inserted, duplicates: first.duplicates, merged: first.merged, errors: first.errors })

const second = await rpc('intel.ingest', { source: 'linuxdo', items: REAL })
show('第 2 轮（完全相同 → 应全部重复）', { fetched: second.fetched, inserted: second.inserted, duplicates: second.duplicates, merged: second.merged })

// 近似重复：同一件事换了个说法、URL 不同
const near = [{
  url: 'https://linux.do/t/9999999',
  title: 'GPT Plus 周限账号到底是不是纯看运气？没有5小时限额',
  author: 'someone',
  engagement: { replies: 3, views: 40, likes: 1 },
}]
const third = await rpc('intel.ingest', { source: 'linuxdo', items: near })
show('第 3 轮（近似标题 → 应 merged）', { inserted: third.inserted, duplicates: third.duplicates, merged: third.merged, items: third.items })

// URL 换参数但同一帖
const sameUrl = [{
  source_id: '3208330',
  url: 'https://linux.do/t/3208330?u=abc&utm_source=x',
  title: '抽个 Premium 名额（转发）',
}]
const fourth = await rpc('intel.ingest', { source: 'linuxdo', items: sameUrl })
show('第 4 轮（同 id + 带 utm → 应重复）', { inserted: fourth.inserted, duplicates: fourth.duplicates })

const query = await rpc('intel.query', { sinceHours: 24 * 400, limit: 50, sort: 'score', status: 'all' })
show('分类与评分', query.items.map((i) => ({ score: i.score, cat: i.category, cluster: i.cluster ? i.cluster.sources.length : 0, title: i.title.slice(0, 40) })))

// 跨源聚类：Reddit 上讨论同一件事（英文说法不同）
const crossSource = await rpc('intel.ingest', {
  source: 'reddit',
  items: [{
    source_id: 'abc123',
    url: 'https://www.reddit.com/r/OpenAI/comments/abc123/gpt_plus_weekly_limit_luck/',
    title: 'GPT Plus weekly limit account — is it pure luck whether you avoid the 5 hour cap?',
    author: 'someone',
    engagement: { upvotes: 420, comments: 88 },
    posted_at: Math.floor(Date.now() / 1000) - 3600,
  }],
})
show('跨源（Reddit 同一话题）', { inserted: crossSource.inserted, merged: crossSource.merged, items: crossSource.items })

const clusters = await rpc('intel.stats', { sinceHours: 24 * 400 })
show('聚类数 / 跨源聚类数', { clusters: clusters.clusters, crossSource: clusters.crossSource })

const alerts2 = await rpc('intel.alerts', { limit: 20 })
show('告警（修规则后）', alerts2.alerts.map((a) => ({ sev: a.severity, kind: a.kind, msg: a.message.slice(0, 60) })))
