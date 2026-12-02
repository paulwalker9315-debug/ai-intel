/**
 * 判定层：获取方式（obtain）、惩罚系数、二审口径、综合评分。
 *
 * 思路借鉴 ZiChuanLan/freebie-radar（MIT）的 obtain.ts / score.ts / noise.ts / evidence.ts，
 * 按「AI 情报」场景改写：
 *  - 热度（互动量 × 时效 × 分类加成 × 跨源）仍是主轴，入库时算一次存进 items.heat，之后不再变；
 *  - 二审（由 Agent 完成，不需要额外 API key）给出 keep / quality / obtain / category；
 *  - 最终分 = 热度与质量的加权 × 获取方式系数 × 惩罚系数。缺失的维度不参与加权。
 */

export const OBTAIN_MODES = ['free', 'conditional', 'lottery', 'trial', 'promo', 'paid']

export const OBTAIN_LABELS = {
  free: '直接可领',
  conditional: '有条件',
  lottery: '抽奖',
  trial: '试用',
  promo: '推广',
  paid: '需付费',
}

/** 「真福利」只认这两种：点开就能拿，或付出明确动作就一定能拿。 */
export const CLEAN_OBTAIN = ['free', 'conditional']

/** 免费福利分类下，各获取方式对分数的乘性系数。 */
export const OBTAIN_FACTOR = { free: 1, conditional: 0.9, trial: 0.6, lottery: 0.5, paid: 0.45, promo: 0.3 }

const FREE_HINT = /免费|白嫖|白送|白给|0\s*元|零元|\bfree\b/i

/**
 * 规则兜底：二审没结论时用关键词粗分。
 * 顺序有意为之：抽奖 > 推广 > 试用 > 有条件 > 付费 > 直接可领。
 * 「免费体验我们的服务」既像免费又像推广，必须判推广。
 */
export function guessObtain(title, summary = '') {
  const t = `${title ?? ''} ${summary ?? ''}`.slice(0, 800)
  if (/抽奖|抽\s*\d+\s*(份|个|名|位)|抽个|抽一个|抽取|随机送|开奖|中奖|摇号|锦鲤|抽名额|\bgiveaway\b|\braffle\b|\blottery\b/i.test(t)) return 'lottery'
  if (/招募|代理|加盟|我们的服务|自营|软广|推广位|商务合作|招商|诚招|带货|分成|返利|\baff\b|\bsponsored\b|注册送.{0,12}(充值|首充)|充值才/i.test(t)) return 'promo'
  if (/试用|免费体验\s*\d+\s*天|首月免费|首月\s*\d|体验期|试用期|体验卡|\d+\s*天免费|免费\s*\d+\s*天|\bfree\s+trial\b|\btrial\b|\bfirst\s+month\b/i.test(t)) return 'trial'
  if (/回帖|盖楼|转发|关注.{0,6}领|邀请|拉新|实名|绑卡|下单|首单|充值|发帖|评论.{0,6}领|签到.{0,6}领|分享.{0,6}得|学生认证|\breferral\b|\binvite\b/i.test(t)) return 'conditional'
  if (!FREE_HINT.test(t) && /[$¥￥]\s*\d|\d+\s*元|付费|\bpaid\b|折扣|优惠码|\d+\s*折|\bdiscount\b|\bcoupon\b/i.test(t)) return 'paid'
  return 'free'
}

/** 求助 / 提问 / 抱怨类标题。明确的教程（「如何……教程」）不算。 */
const NOISE_TITLE = /^(怎样|怎么|如何|哪里|哪个|为什么|为何)|请问|有没有|求推荐|求一个|值得买吗|不够用|用完了|失效了|吐槽|后悔|谁有|求个|求购|哪有|求助|求带|有人知道|怎么弄|能白嫖吗|吗\s*[?？]?\s*$|[?？]\s*$/i

export function isNoiseTitle(title) {
  const t = String(title ?? '').trim()
  if (!t) return false
  if (/^(如何|怎么|怎样)/.test(t) && /教程|攻略|步骤|指南/.test(t) && !/请问|求助|有没有|失效|[?？]/.test(t)) return false
  return NOISE_TITLE.test(t)
}

/** 引流话术：福利只是钩子，真实目的是加好友 / 进群。 */
const LURE_RE = /加微|加v(?![a-z0-9])|vx[:：]|wx[:：]|私信|私聊|评论区扣|扣\s*1|进群|加群|关注后私|\bdm\s+me\b|link\s+in\s+bio/i

/** 乘性惩罚：疑问/求助 ×0.6、引流 ×0.6、标题过短 ×0.72，下限 0.15。 */
export function penaltyFactor(title, summary = '') {
  const notes = []
  let factor = 1
  const t = String(title ?? '')
  if (isNoiseTitle(t)) { factor *= 0.6; notes.push('疑问/求助 ×0.6') }
  if (LURE_RE.test(`${t} ${summary ?? ''}`)) { factor *= 0.6; notes.push('引流话术 ×0.6') }
  if (t && t.trim().length < 6) { factor *= 0.72; notes.push('标题过短 ×0.72') }
  return { factor: Math.max(0.15, factor), notes }
}

/** 二审质量分 1–5 星 → 0–100。1 星等于出局。 */
export const QUALITY_CURVE = { 1: 8, 2: 30, 3: 55, 4: 80, 5: 100 }

/** 已二审时，质量占最终分的权重；其余给热度。 */
export const QUALITY_WEIGHT = 0.55

function round1(n) {
  return Math.round(n * 10) / 10
}

function clamp(n, lo = 0, hi = 100) {
  if (!Number.isFinite(n)) return lo
  return Math.max(lo, Math.min(hi, n))
}

/**
 * 合成最终分。
 * @param {{heat:number, category:string, obtain?:string|null, aiKeep?:number|boolean|null, aiQuality?:number|null, title?:string, summary?:string}} input
 * @returns {{total:number, heat:number, quality:number|null, obtainFactor:number, penalty:number, notes:string[]}}
 */
export function finalScore({ heat, category, obtain = null, aiKeep = null, aiQuality = null, title = '', summary = '' }) {
  const h = clamp(Number(heat) || 0)
  if (aiKeep === 0 || aiKeep === false) {
    // 二审判否：直接压到底，防止互动量把垃圾顶回来
    return { total: Math.min(round1(h * 0.25), 25), heat: h, quality: null, obtainFactor: 1, penalty: 0.25, notes: ['二审判否'] }
  }
  const notes = []
  let base = h
  let quality = null
  const q = Number(aiQuality)
  if (aiQuality != null && Number.isFinite(q)) {
    const star = Math.min(5, Math.max(1, Math.round(q)))
    quality = QUALITY_CURVE[star]
    base = h * (1 - QUALITY_WEIGHT) + quality * QUALITY_WEIGHT
    notes.push(`二审 ${star} 星`)
  }
  const obtainFactor = category === 'freebie' && obtain ? (OBTAIN_FACTOR[obtain] ?? 1) : 1
  if (obtainFactor < 1) notes.push(`${OBTAIN_LABELS[obtain] ?? obtain} ×${obtainFactor}`)
  const penalty = penaltyFactor(title, summary)
  notes.push(...penalty.notes)
  return {
    total: clamp(round1(base * obtainFactor * penalty.factor)),
    heat: h,
    quality,
    obtainFactor,
    penalty: penalty.factor,
    notes,
  }
}

/**
 * 二审口径。随 intel_review_queue 一起返回，保证 Agent 每次都按同一套标准判，
 * SKILL.md 里的说明与这里保持一致。
 */
export const REVIEW_RUBRIC = [
  '逐条判断，每条输出 { id, keep, category, obtain, quality, reason }。',
  '判断依据是帖子本身的内容，不是来源名称，也不是标题里有没有「免费 / 额度 / 会员」这类词。',
  'keep：对追踪 AI 工具、模型、开源项目、免费额度的人有没有信息价值。纯灌水、无关话题、广告引流判 false。',
  'category：freebie / model / oss / tool / paper / tutorial / hotspot / discussion / other 之一。',
  '  - freebie 必须有明确可领取或可免费使用的对象；只出现免费、额度、会员等字眼不算。',
  '  - 测评、横评、使用感受、选购科普、榜单推荐不是 freebie，归 tutorial 或 discussion。',
  '  - oss 必须有开源依据（仓库链接、开源协议、源码）；只有版本号不算。',
  '  - 提问求助、经验交流归 discussion。',
  'obtain（仅 freebie 需要填，其余留空）：',
  '  free 点开就能领 / conditional 需要注册、实名、回帖、邀请、签到等明确动作 / lottery 抽奖或随机名额 /',
  '  trial 到期收费的试用 / promo 商家推广引流（如「注册送体验金但充值才能用」）/ paid 需要付钱。',
  'quality：1–5 星。5 = 当天就该看的重要信息；3 = 一般有用；1 = 基本没价值。',
  'reason：一句中文，说清楚依据（送什么、什么条件、为什么不算）。',
].join('\n')
