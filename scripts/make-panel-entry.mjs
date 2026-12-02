#!/usr/bin/env node
/**
 * 生成插件面板的引导入口：<pluginDir>/panel/index.html + panel/bootstrap.js
 *
 * 用法：
 *   node _shared/make-panel-entry.mjs --dir <插件目录> --id <插件 id> --title <面板标题> --port-base 41371
 */

import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`)
  if (index === -1) return fallback
  return process.argv[index + 1]
}

const dir = resolve(arg('dir', '.'))
const id = arg('id', '')
const title = arg('title', '插件面板')
const portBase = Number(arg('port-base', '41370'))

if (!id) {
  console.error('缺少 --id')
  process.exit(1)
}

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  :root { color-scheme: light dark; }
  body {
    margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
    padding: 24px; box-sizing: border-box; background: Canvas; color: CanvasText;
    font: 13px/1.65 system-ui, -apple-system, "Segoe UI", sans-serif;
  }
  .poc-card { width: 100%; max-width: 470px; }
  .poc-card h1 { font-size: 14px; margin: 0 0 6px; }
  .poc-card p { margin: 0 0 10px; color: #7a7a80; }
  .poc-status { padding: 10px 12px; border-radius: 8px; background: rgba(127,127,127,.12); margin: 12px 0; }
  .poc-status.ok { background: rgba(26,127,55,.12); }
  .poc-status.bad { background: rgba(196,48,43,.12); }
  .poc-card ol { padding-left: 18px; margin: 8px 0; color: #7a7a80; }
  .poc-card button {
    font: inherit; padding: 6px 12px; border-radius: 7px; cursor: pointer; margin: 4px 6px 0 0;
    border: 1px solid rgba(127,127,127,.35); background: rgba(127,127,127,.12); color: inherit;
  }
  .poc-card code { font-family: ui-monospace, Consolas, monospace; font-size: 11px; }
  .poc-diag { display: none; margin-top: 12px; }
  .poc-diag textarea {
    width: 100%; box-sizing: border-box; height: 92px; padding: 6px; resize: vertical;
    border-radius: 6px; border: 1px solid rgba(127,127,127,.3); background: rgba(127,127,127,.08);
    color: inherit; font: 11px/1.5 ui-monospace, Consolas, monospace;
  }
  #poc-hint { display: none; }
</style>
</head>
<body>
<div class="poc-card">
  <h1>${title}</h1>
  <p>面板由插件自带的后台服务提供，这里只负责找到它并跳转过去。</p>
  <div id="poc-status" class="poc-status">正在查找后台服务…</div>
  <p id="poc-hint">打开面板时宿主会自动拉起这个项目的插件服务，通常几秒就能进去。<br />
    如果一直停在这里：① 确认插件已启用；② 在本项目的任意会话里发一条消息（这条消息会启动插件）；
    ③ 回到这里点「重新探测」。</p>
  <div id="poc-actions"></div>
  <div id="poc-diag" class="poc-diag">
    <p>把这段诊断信息复制给 Agent，能立刻定位卡在哪一步：</p>
    <textarea id="poc-diag-text" readonly></textarea>
  </div>
</div>
<script>window.__PLUGIN_PANEL__ = ${JSON.stringify({ id, title, portBase })}</script>
<script src="./bootstrap.js"></script>
</body>
</html>`

mkdirSync(join(dir, 'panel'), { recursive: true })
writeFileSync(join(dir, 'panel', 'index.html'), html, 'utf8')
copyFileSync(join(here, 'bootstrap.js'), join(dir, 'panel', 'bootstrap.js'))
console.log(`已生成引导页：${join(dir, 'panel', 'index.html')}`)
console.log(`插件 id=${id}  标题=${title}  端口基准=${portBase}`)