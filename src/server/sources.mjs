/**
 * 源定义与采集规格。
 *
 * 这份文件同时被两处消费：
 *  - server：健康检查、面板展示源的元信息
 *  - skills/ai-intel/SKILL.md：Agent 采集时的目标清单（文档与代码同源，避免漂移）
 *
 * `how` 说明这条源实际怎么抓。本机实测结论（2026-11-21）：
 *  - linux.do 走 curl 一律 403（Cloudflare 挑战），内置浏览器可拿到 /latest.json
 *  - reddit 走 curl/代理一律 403，页面明确要求「登录账号或 developer token」
 *  - x.com 内置浏览器已登录，时间线可直接读
 */
export const SOURCES = {
  x: {
    key: 'x',
    label: 'X',
    color: '#1d9bf0',
    how: 'browser',
    loginRequired: true,
    hint: '内置浏览器打开 x.com，用搜索页读话题，或读账号时间线',
    targets: [
      { kind: 'search', q: 'AI tool lang:en min_faves:200', note: '英文高互动 AI 工具' },
      { kind: 'search', q: '免费 OR 白嫖 OR "free credits" AI', note: '中文免费福利' },
      { kind: 'search', q: 'Claude Code OR Codex OR Cursor', note: 'AI 编程工具热点' },
      { kind: 'search', q: 'LLM model release', note: '模型发布' },
    ],
  },
  reddit: {
    key: 'reddit',
    label: 'Reddit',
    color: '#ff4500',
    how: 'browser',
    loginRequired: true,
    hint: '先在面板「源连接」里登录 Reddit，之后用 /r/<sub>/hot.json 读',
    subreddits: [
      'LocalLLaMA', 'OpenAI', 'ClaudeAI', 'ChatGPT', 'singularity',
      'MachineLearning', 'artificial', 'DeepSeek', 'AI_Agents', 'LLMDevs',
    ],
  },
  linuxdo: {
    key: 'linuxdo',
    label: 'LINUX DO',
    color: '#f0a020',
    how: 'browser',
    loginRequired: false,
    hint: '内置浏览器打开 linux.do/latest.json 与 top.json，无需登录',
    endpoints: [
      { path: '/latest.json?page=1', note: '最新' },
      { path: '/top.json?period=daily', note: '日榜' },
      { path: '/top.json?period=weekly', note: '周榜' },
    ],
    categories: {
      4: '开发调优',
      34: '福利羊毛',
      36: '搞七捻三',
      11: '闲聊',
    },
  },
  aipromonow: {
    key: 'aipromonow',
    label: 'AI 优惠雷达',
    color: '#10b981',
    how: 'http',
    loginRequired: false,
    hint: '服务端直连 aipromonow.com（无需浏览器）。配置 AIPROMONOW_API_KEY 走官方接口，否则解析网页数据',
    // 这个源由插件进程自己抓（intel_collect_aipromonow），不需要 Agent 用浏览器逐页读
    collectTool: 'intel_collect_aipromonow',
    lines: [
      { kind: 'deals', path: '/deals?page=1..18', note: '优惠与免费额度，24 条/页，按更新时间倒序' },
      { kind: 'checkins', path: '/checkin', note: '签到领 Token，约 16 条' },
      { kind: 'free-models', path: '/free-gpt-token-api', note: '免费 API 中转站目录' },
    ],
    api: {
      base: 'https://api.aipromonow.com',
      keyEnv: 'AIPROMONOW_API_KEY',
      endpoints: ['/api/deals?locale=zh&page=N', '/api/checkins?locale=zh', '/api/mp/free-models?locale=zh'],
      quota: '每账号每天 1000 次，00:00 UTC 重置',
    },
    // 只有这两个状态算「仍在架」；failed 是已失效/已结束，采集时丢弃
    liveStatus: ['live', 'verified'],
  },
}

export const SOURCE_KEYS = Object.keys(SOURCES)

export function sourceMeta(key) {
  return SOURCES[key] ?? { key, label: key, color: '#888', how: 'unknown', loginRequired: false }
}

/** 面板「源连接」检查清单（给用户看的可执行动作）。 */
export function sourceChecklist() {
  return SOURCE_KEYS.map((key) => {
    const meta = SOURCES[key]
    return {
      key,
      label: meta.label,
      color: meta.color,
      loginRequired: meta.loginRequired,
      hint: meta.hint,
    }
  })
}
