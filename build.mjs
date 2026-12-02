#!/usr/bin/env node
/**
 * ai-intel 构建脚本。
 *
 * 产物：
 *   server.mjs        —— esbuild 打成单文件 ESM（只依赖 node 内置模块）
 *   panel/index.html  —— 引导页（由 _shared/make-panel-entry.mjs 生成）
 *   web/index.html    —— 面板 SPA（手写单文件，构建期只做一次占位校验）
 *
 * 用法：node build.mjs [--minify]
 */
import { spawnSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here)
const shared = resolve(root, 'scripts')
const argv = process.argv.slice(2)
const minify = argv.includes('--minify')

/** esbuild 的查找顺序：直接 import → 本地 node_modules → 环境变量 ESBUILD_PATH。 */
async function loadEsbuild() {
  const candidates = [
    'esbuild',
    join(root, 'node_modules', 'esbuild', 'lib', 'main.js'),
    // 可选：ESBUILD_PATH 指向任意已安装的 esbuild 包目录
    process.env.ESBUILD_PATH ? join(process.env.ESBUILD_PATH, 'lib', 'main.js') : null,
  ].filter(Boolean)
  let lastError = null
  for (const candidate of candidates) {
    try {
      const mod = await import(candidate.startsWith('esbuild') ? candidate : `file://${candidate.replace(/\\/g, '/')}`)
      return mod.build ?? mod.default?.build
    } catch (error) {
      lastError = error
    }
  }
  throw new Error(
    [
      '找不到 esbuild。请任选其一：',
      '  1) 在 ai-intel 目录执行 npm i（安装 devDependencies 里的 esbuild）',
      '  2) 设置 ESBUILD_PATH 指向任意已安装的 esbuild 包目录，如 /path/to/node_modules/esbuild',
      `  实际报错：${lastError?.message ?? 'unknown'}`,
    ].join('\n'),
  )
}

const build = await loadEsbuild().catch((error) => {
  console.error(`\n✗ ${error.message}\n`)
  process.exit(1)
})

console.log('[1/3] 打包服务端 → server.mjs')
await build({
  entryPoints: [join(root, 'src', 'server', 'index.mjs')],
  outfile: join(root, 'server.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  minify,
  legalComments: 'none',
  banner: {
    js: [
      "import { createRequire as __createRequire } from 'node:module';",
      'const require = __createRequire(import.meta.url);',
    ].join('\n'),
  },
  define: { 'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production') },
  logLevel: 'warning',
})

console.log('[2/3] 生成面板引导页 → panel/')
const entry = spawnSync(
  process.execPath,
  [join(shared, 'make-panel-entry.mjs'), '--dir', root, '--id', 'ai-intel', '--title', 'AI 情报空间', '--port-base', '41373'],
  { encoding: 'utf8' },
)
if (entry.status !== 0) {
  console.error(entry.stdout, entry.stderr)
  throw new Error('生成 panel/index.html 失败')
}

console.log('[3/3] 校验面板产物')
const webIndex = join(root, 'web', 'index.html')
if (!existsSync(webIndex)) throw new Error(`缺少 ${webIndex}`)
const size = statSync(webIndex).size
const serverSize = statSync(join(root, 'server.mjs')).size
console.log(`  web/index.html   ${(size / 1024).toFixed(1)} KB`)
console.log(`  server.mjs       ${(serverSize / 1024).toFixed(1)} KB`)
console.log('构建完成。')
