#!/usr/bin/env node
/**
 * ai-intel 自检：起 server.mjs → /health → /app/ → smoke.json 里的只读 RPC → MCP tools/list。
 *
 * 用法：node scripts/verify.mjs [--dir .] [--port 41373]
 *
 * 注意：端口若与本机正在运行的面板后端相同，自检会连到旧进程并得到假通过。端口被占时用 --port 换一个。
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  return index === -1 ? fallback : process.argv[index + 1]
}

const dir = resolve(arg('dir', root))
const need = (label, path) => {
  if (!existsSync(path)) {
    console.error(`✗ 缺少 ${label}（${path}）`)
    process.exit(1)
  }
  return path
}

const mcpPath = need('mcp.json', join(dir, 'mcp.json'))
const smokePath = need('smoke.json', join(dir, 'smoke.json'))
const serverPath = need('server.mjs', join(dir, 'server.mjs'))

const mcp = JSON.parse(readFileSync(mcpPath, 'utf8'))
const smoke = JSON.parse(readFileSync(smokePath, 'utf8'))
const serverName = Object.keys(mcp.mcpServers ?? {})[0]
const port = Number(arg('port', mcp.mcpServers?.[serverName]?.env?.PANEL_PORT_BASE ?? 41373))
const base = `http://127.0.0.1:${port}`
const dataDir = mkdtempSync(join(tmpdir(), 'ai-intel-verify-'))

const logs = []
let child = null

const stop = (code) => {
  try {
    child?.kill()
  } catch {
    /* ignore */
  }
  try {
    rmSync(dataDir, { recursive: true, force: true })
  } catch {
    /* ignore */
  }
  process.exit(code)
}

const fail = (message) => {
  console.error(`\n✗ ${message}`)
  const tail = logs.join('').trim()
  if (tail) console.error(`\n--- server 输出 ---\n${tail.slice(-2000)}`)
  stop(1)
}

child = spawn(process.execPath, [serverPath], {
  cwd: dir,
  env: { ...process.env, PANEL_PORT_BASE: String(port), PLUGIN_DATA_DIR: dataDir },
  stdio: ['pipe', 'pipe', 'pipe'],
})
child.stdout.on('data', (chunk) => logs.push(String(chunk)))
child.stderr.on('data', (chunk) => logs.push(String(chunk)))
child.on('exit', (code) => {
  if (code !== 0 && code !== null) fail(`server.mjs 提前退出（code ${code}）`)
})

async function waitForHealth(timeoutMs = 25_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/health`)
      if (response.ok) return await response.json()
    } catch {
      /* 还没起来 */
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  return null
}

const health = await waitForHealth()
if (!health) fail(`/health 在 25 秒内没有响应（端口 ${port}）。若该端口已被占用，用 --port 换一个。`)
console.log(`✓ /health          port=${health.port} plugin=${health.plugin} v${health.version}`)

const appResponse = await fetch(`${base}/app/`)
if (!appResponse.ok) fail(`/app/ 返回 ${appResponse.status}`)
const appHtml = await appResponse.text()
if (!/<html/i.test(appHtml)) fail('/app/ 返回的不是 HTML')
console.log(`✓ /app/            ${appHtml.length} 字节 HTML`)

const calls = Array.isArray(smoke) ? smoke : (smoke.rpc ?? smoke.calls ?? [])
if (calls.length === 0) fail('smoke.json 里没有可跑的 RPC 调用')
for (const call of calls) {
  const method = typeof call === 'string' ? call : call.method
  const args = typeof call === 'string' ? {} : (call.args ?? call.params ?? {})
  const response = await fetch(`${base}/rpc`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ method, args }),
  })
  const json = await response.json().catch(() => null)
  if (!response.ok || json?.ok === false) {
    fail(`RPC ${method} 失败：HTTP ${response.status} ${JSON.stringify(json).slice(0, 300)}`)
  }
  console.log(`✓ RPC ${method}`)
}

// MCP 走 stdin/stdout：initialize → tools/list（不要关 stdin，server 靠它判断宿主退出）
const send = (message) => child.stdin.write(`${JSON.stringify(message)}\n`)
send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'verify', version: '0' } } })
send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} })

await new Promise((r) => setTimeout(r, 1500))
const toolNames = [...logs.join('').matchAll(/"name"\s*:\s*"([a-z][a-z0-9_]+)"/g)].map((m) => m[1])
const intelTools = toolNames.filter((name) => name.startsWith('intel_'))
if (intelTools.length === 0) fail('MCP tools/list 没有返回任何 intel_* 工具')
console.log(`✓ MCP tools/list   ${intelTools.length} 个工具：${intelTools.slice(0, 4).join(', ')}…`)

console.log('\n自检通过。')
stop(0)
