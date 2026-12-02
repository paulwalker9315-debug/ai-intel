/**
 * 演示数据：真实抓取的 LINUX DO 条目（2026-11-21 latest.json），
 * 仅用于本地验证面板渲染，不写入插件生产数据目录。
 * 用法：node scripts/seed-demo.mjs [port]
 */
const PORT = Number(process.argv[2] || 41373)

const ITEMS = [
  { source_id: '3213925', url: 'https://linux.do/t/3213925', title: '有人在 Hermes Agent 上遇到过推送思考链的问题吗？', author: 'zzzwh', posted_at: '2026-11-20T23:40:02.448Z', engagement: { replies: 3, views: 58, likes: 1 } },
  { source_id: '3207584', url: 'https://linux.do/t/3207584', title: 'GPT Plus 没有 5 小时限额的周限账号是纯看运气的吗', author: 'fengfeng16', posted_at: '2026-11-20T01:39:57.066Z', engagement: { replies: 21, views: 718, likes: 24 } },
  { source_id: '3208330', url: 'https://linux.do/t/3208330', title: '【46周】周五了来点轻松的，抽个 Premium 名额', author: 'neo', posted_at: '2026-11-20T03:07:50.301Z', engagement: { replies: 1064, views: 3900, likes: 562 } },
  { source_id: '3203961', url: 'https://linux.do/t/3203961', title: '做了一个更契合原版 Antigravity 的增强插件', author: 'HitoriBocchi', posted_at: '2026-11-19T08:40:47.370Z', engagement: { replies: 25, views: 985, likes: 69 } },
  { source_id: '2603032', url: 'https://linux.do/t/2603032', title: '电纸书低成本翻页器教程', author: 'Reno', posted_at: '2026-07-17T06:34:21.553Z', engagement: { replies: 25, views: 573, likes: 28 } },
  { source_id: '3210784', url: 'https://linux.do/t/3210784', title: '[开源推广] OhMyShot：macOS 原生截图 / 录屏 / OCR 工具，CleanShot X 的开源平替', author: 'Morax', posted_at: '2026-11-20T07:40:09.815Z', engagement: { replies: 22, views: 176, likes: 19 } },
  { source_id: '3213921', url: 'https://linux.do/t/3213921', title: 'codex风控', author: 'nb666', posted_at: '2026-11-20T23:34:20.168Z', engagement: { replies: 5, views: 158, likes: 0 } },
  { source_id: '3213556', url: 'https://linux.do/t/3213556', title: '半夜不睡觉研究注册谷歌号', author: '_Luna', posted_at: '2026-11-20T17:04:32.218Z', engagement: { replies: 19, views: 810, likes: 7 } },
  { source_id: '3211590', url: 'https://linux.do/t/3211590', title: '大伙都是怎么切agy账号的？', author: 'luckyporo', posted_at: '2026-11-20T09:27:34.193Z', engagement: { replies: 22, views: 464, likes: 5 } },
  { source_id: '3213354', url: 'https://linux.do/t/3213354', title: '各位佬友到没到2级', author: 'NykHuan', posted_at: '2026-11-20T16:05:03.162Z', engagement: { replies: 29, views: 222, likes: 25 } },
  { source_id: '3212566', url: 'https://linux.do/t/3212566', title: '哈基米元素大赏(4 neon制作的前端)', author: 'MackMa', posted_at: '2026-11-20T13:12:03.725Z', engagement: { replies: 12, views: 707, likes: 22 } },
  { source_id: '3069964', url: 'https://linux.do/t/3069964', title: '【貔貅币：长见识了】有没有币圈的佬，来看看这是什么情况', author: 'cuser', posted_at: '2026-10-24T12:36:15.990Z', engagement: { replies: 31, views: 534, likes: 9 } },
]

async function rpc(method, args) {
  const response = await fetch(`http://127.0.0.1:${PORT}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ method, args }),
  })
  const payload = await response.json()
  if (!payload.ok) throw new Error(payload.error)
  return payload.result
}

const report = await rpc('intel.ingest', { source: 'linuxdo', items: ITEMS })
console.log('ingest:', JSON.stringify({ inserted: report.inserted, duplicates: report.duplicates, merged: report.merged }))
const stats = await rpc('intel.stats', { sinceHours: 24 * 400 })
console.log('stats:', JSON.stringify({ total: stats.total, clusters: stats.clusters, byCategory: stats.byCategory }))
