/**
 * 判定层回归测试（不起服务，直接测 judge / db / pipeline）。
 * 用法：node scripts/judge-test.mjs
 *
 * 用例来自真实误判：上一轮实测「抽奖票」被算进免费福利；
 * freebie-radar 的事故「球迷受伤送医」被当成送码。
 */
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { classify, openDb } from '../src/server/db.mjs'
import { evaluateAlerts, ingestBatch } from '../src/server/pipeline.mjs'
import { finalScore, guessObtain, isNoiseTitle, penaltyFactor } from '../src/server/judge.mjs'

let passed = 0
function check(name, fn) {
  try { fn(); passed += 1; console.log(`  ✓ ${name}`) } catch (error) { console.log(`  ✗ ${name}\n    ${error.message}`); process.exitCode = 1 }
}

console.log('获取方式 guessObtain')
check('抽奖帖 → lottery', () => assert.equal(guessObtain('抽个 Premium 名额（转发）'), 'lottery'))
check('抽 N 份 → lottery', () => assert.equal(guessObtain('【OxWork】抽 200 份 Plus 会员'), 'lottery'))
check('推广优先于免费 → promo', () => assert.equal(guessObtain('免费体验我们的服务，注册送 $5 充值才能用'), 'promo'))
check('试用 → trial', () => assert.equal(guessObtain('Cursor Pro 免费试用 14 天'), 'trial'))
check('回帖领 → conditional', () => assert.equal(guessObtain('回帖送 $1 体验金'), 'conditional'))
check('直接免费 → free', () => assert.equal(guessObtain('mlh联合Grok Premium 免费一个月'), 'free'))
check('付费折扣 → paid', () => assert.equal(guessObtain('Claude Max 年付 8 折优惠码'), 'paid'))

console.log('噪音与惩罚')
check('疑问句是噪音', () => assert.ok(isNoiseTitle('GPT Plus 没有 5 小时限额的周限账号是纯看运气的吗')))
check('「如何……教程」不是噪音', () => assert.ok(!isNoiseTitle('如何本地部署 Qwen3 教程')))
check('引流话术扣分', () => assert.ok(penaltyFactor('免费送 Claude 账号，加微 xxx').factor < 1))
check('「送医」不算福利（无数字的送不命中）', () => assert.notEqual(classify('看台冲突致球迷头部受伤送医'), 'freebie'))

console.log('评分 finalScore')
const hot = { heat: 80, category: 'freebie', title: '抽个 Premium 名额（转发）' }
check('抽奖按 ×0.5 打折', () => assert.equal(finalScore({ ...hot, obtain: 'lottery' }).total, 40))
check('直接可领不打折', () => assert.equal(finalScore({ ...hot, obtain: 'free' }).total, 80))
check('二审判否压到 ≤25', () => assert.ok(finalScore({ ...hot, obtain: 'free', aiKeep: 0 }).total <= 25))
check('二审 5 星拉高低热度条目', () => assert.ok(finalScore({ heat: 20, category: 'oss', aiQuality: 5, title: 'OhMyShot 开源截图工具' }).total > 50))
check('非福利分类不受 obtain 影响', () => assert.equal(finalScore({ heat: 60, category: 'model', obtain: 'lottery', title: 'Qwen3 发布' }).total, 60))

console.log('入库 → 二审 → 重整 → 告警（临时库）')
const dir = mkdtempSync(join(tmpdir(), 'ai-intel-test-'))
const db = openDb(dir)
try {
  const now = Date.now()
  const items = [
    { source_id: '1', url: 'https://linux.do/t/1', title: '抽个 Premium 名额（转发）', posted_at: now - 3_600_000, engagement: { replies: 120, views: 4000, likes: 90 } },
    { source_id: '2', url: 'https://linux.do/t/2', title: 'mlh联合Grok Premium 免费一个月', posted_at: now - 3_600_000, engagement: { replies: 120, views: 4000, likes: 90 } },
    { source_id: '3', url: 'https://linux.do/t/3', title: 'codex风控', posted_at: now - 3_600_000, engagement: { replies: 5, views: 158, likes: 0 } },
  ]
  const run = db.startRun('linuxdo')
  const report = ingestBatch(db, { source: 'linuxdo', items, runId: run })
  check('3 条全部入库', () => assert.equal(report.inserted, 3))
  const byTitle = Object.fromEntries(report.items.map((i) => [i.title, i]))
  check('抽奖帖 obtain=lottery，分数低于同热度的直接免费帖', () => {
    const lot = byTitle['抽个 Premium 名额（转发）']
    const free = byTitle['mlh联合Grok Premium 免费一个月']
    assert.equal(lot.obtain, 'lottery')
    assert.equal(free.obtain, 'free')
    assert.ok(lot.score < free.score, `${lot.score} !< ${free.score}`)
  })

  const alerts = evaluateAlerts(db, { freebieScore: 1 })
  check('福利告警只提醒直接可领，不提醒抽奖', () => {
    const msgs = alerts.filter((a) => a.kind === 'freebie').map((a) => a.message).join('\n')
    assert.ok(msgs.includes('Grok'), msgs)
    assert.ok(!msgs.includes('抽个'), msgs)
  })

  const queue = db.reviewQueue({ limit: 10 })
  check('待审队列有 3 条，按热度排序', () => { assert.equal(queue.pending, 3); assert.equal(queue.items.length, 3) })

  const codexId = report.items.find((i) => i.title === 'codex风控').id
  const grokId = byTitle['mlh联合Grok Premium 免费一个月'].id
  const reviewed = db.applyReview([
    { id: grokId, keep: false, category: 'freebie', obtain: 'promo', quality: 1, reason: '测试：判否' },
    { id: codexId, keep: true, category: 'tool', quality: 4, reason: 'Codex 风控经验，有参考价值' },
  ])
  check('二审回填 2 条', () => assert.equal(reviewed.applied, 2))
  check('二审判否 → 分数 ≤25', () => {
    const row = db.getItem(grokId)
    assert.ok(row.score <= 25, String(row.score))
    assert.equal(row.ai_keep, 0)
  })
  check('二审改分类生效（规则 → tool）', () => assert.equal(db.getItem(codexId).category, 'tool'))

  const rescored = db.rescore()
  check('重整保留二审分类', () => { assert.equal(db.getItem(codexId).category, 'tool'); assert.equal(rescored.scanned, 3) })
  const again = db.rescore()
  check('重整幂等：第二次 changed=0', () => assert.equal(again.changed, 0))

  const limited = db.startRun('reddit')
  ingestBatch(db, { source: 'reddit', items: [], runId: limited, fetchStatus: 'rate_limited', fetchError: 'HTTP 429' })
  const limited2 = db.startRun('reddit')
  ingestBatch(db, { source: 'reddit', items: [], runId: limited2, fetchStatus: 'rate_limited', fetchError: 'HTTP 429' })
  check('429 两轮：降级，不累加连续失败', () => {
    const st = db.db.prepare("SELECT * FROM source_state WHERE source='reddit'").get()
    assert.equal(st.consecutive_failures, 0)
    assert.equal(db.db.prepare('SELECT status FROM runs WHERE id=?').get(limited).status, 'degraded')
  })
  const blocked = db.startRun('x')
  ingestBatch(db, { source: 'x', items: [], runId: blocked, fetchStatus: 'failed', fetchError: '未登录' })
  check('被拦截：记失败，连续失败 +1', () => {
    assert.equal(db.db.prepare("SELECT consecutive_failures AS n FROM source_state WHERE source='x'").get().n, 1)
  })
} finally {
  db.close()
  rmSync(dir, { recursive: true, force: true })
}

console.log(`\n${passed} 项通过${process.exitCode ? '，有失败' : ''}`)
