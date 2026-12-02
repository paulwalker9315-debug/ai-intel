/**
 * 面板引导页脚本（两个插件共用）
 *
 * 运行环境：proma-file:// 沙箱 iframe，sandbox="allow-scripts"（无 allow-same-origin）。
 * 已实测：
 *   - 能 fetch http://127.0.0.1:<port>（服务端需回 ACAO）；
 *   - 能让自身导航到该地址，导航后与后端同源，fetch / 相对路径 / 内联脚本均正常；
 *   - 导航后 localStorage 仍被禁用（SecurityError），confirm/alert 不弹，
 *     window.open / 表单提交 / 下载不可用。
 *
 * 因此在服务未起时这里只负责「说清楚为什么」并给出可点的重试与直连入口。
 */
(function () {
  var config = window.__PLUGIN_PANEL__ || {}
  var PLUGIN_ID = String(config.id || '')
  var TITLE = String(config.title || '插件面板')
  var PORT_BASE = Number(config.portBase || 0)
  var PORT_TRIES = Number(config.portTries || 10)
  var TIMEOUT_MS = Number(config.timeoutMs || 180000)
  var PROBE_MS = Number(config.probeTimeoutMs || 900)

  var PORTS = []
  for (var i = 0; i < PORT_TRIES; i += 1) PORTS.push(PORT_BASE + i)

  // 同一台机器上可能同时跑多个工作区（各自一套 vault / invest.db）。
  // 只按 plugin 匹配会连到别的工作区的后端 —— 看到的目录树根本不是自己的。
  // 宿主在面板 URL 上带 `?workspace=<slug>` 时就必须同时匹配；
  // 不带（旧宿主 / 手开引导页）时保持旧行为，只看 plugin。
  var WORKSPACE = (function () {
    try {
      return String(new URLSearchParams(location.search).get('workspace') || '').trim()
    } catch (error) {
      return ''
    }
  })()

  function matches(health) {
    if (!health || health.plugin !== PLUGIN_ID || health.ok !== true) return false
    if (!WORKSPACE) return true
    return String(health.workspace || '') === WORKSPACE
  }

  var statusEl = document.getElementById('poc-status')
  var actionsEl = document.getElementById('poc-actions')
  var diagEl = document.getElementById('poc-diag')
  var diagText = document.getElementById('poc-diag-text')
  var hintEl = document.getElementById('poc-hint')

  var deadline = Date.now() + TIMEOUT_MS
  var stopped = false
  var round = 0
  var fetchErrors = 0
  var lastError = ''
  var lastHealthAt = 0
  // 同名插件、但 health.workspace 与当前项目不符的实例（多工作区各起一份时会出现）。
  var foreignWorkspaces = []

  function setStatus(text, kind) {
    if (!statusEl) return
    statusEl.textContent = text
    statusEl.className = 'poc-status' + (kind ? ' ' + kind : '')
  }

  function navigate(port) {
    stopped = true
    setStatus('已找到后台服务（端口 ' + port + '），正在打开面板…', 'ok')
    location.replace('http://127.0.0.1:' + port + '/app/')
  }

  function fetchWithTimeout(url, ms) {
    return new Promise(function (resolve, reject) {
      var settled = false
      var timer = setTimeout(function () {
        if (settled) return
        settled = true
        reject(new Error('timeout ' + ms + 'ms'))
      }, ms)
      fetch(url, { cache: 'no-store' }).then(function (response) {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(response)
      }, function (error) {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(error)
      })
    })
  }

  function renderActions(showJump) {
    if (!actionsEl) return
    actionsEl.innerHTML = ''
    var retry = document.createElement('button')
    retry.textContent = '重新探测'
    retry.onclick = function () {
      deadline = Date.now() + TIMEOUT_MS
      stopped = false
      round = 0
      if (diagEl) diagEl.style.display = 'none'
      probe()
    }
    actionsEl.appendChild(retry)
    if (showJump) {
      PORTS.slice(0, 3).forEach(function (port) {
        var b = document.createElement('button')
        b.textContent = '直连 :' + port
        b.onclick = function () { navigate(port) }
        actionsEl.appendChild(b)
      })
    }
  }

  function fail(text) {
    setStatus(text, 'bad')
    if (hintEl) hintEl.style.display = 'block'
    if (diagEl) diagEl.style.display = 'block'
    if (diagText) {
      diagText.value = [
        'plugin=' + PLUGIN_ID,
        'workspace=' + (WORKSPACE || '(未指定)'),
        'origin=' + location.origin,
        'rounds=' + round,
        'fetchErrors=' + fetchErrors,
        'lastError=' + lastError,
        'lastHealthAt=' + lastHealthAt,
        'ports=' + PORTS.join(','),
        'foreignWorkspaces=' + (foreignWorkspaces.join(',') || '(none)'),
      ].join('\n')
    }
    renderActions(fetchErrors > 0)
  }

  function probe() {
    if (stopped) return
    if (Date.now() > deadline) {
      if (fetchErrors > 0 && lastHealthAt === 0) {
        fail('探测失败：沙箱里对本地地址的请求被拦住了（' + lastError + '）。可试下面的「直连」按钮确认导航是否可行。')
        return
      }
      // 只有「同名插件但属于别的项目」的实例在跑：说明本项目还没装配过这个插件。
      if (foreignWorkspaces.length > 0) {
        fail('找到这个插件的后台服务，但都属于其它项目（' + foreignWorkspaces.join('、') + '）。'
          + '本项目还没启动它：在任意会话里发一条消息（这条消息会启动插件），再点「重新探测」。')
        return
      }
      fail('3 分钟内没有探测到后台服务。')
      return
    }
    round += 1
    var index = 0

    function next() {
      if (stopped) return
      if (index >= PORTS.length) {
        var left = Math.max(0, Math.round((deadline - Date.now()) / 1000))
        setStatus('尚未发现后台服务（第 ' + round + ' 轮，还剩 ' + left + ' 秒）…')
        setTimeout(probe, 2500)
        return
      }
      var port = PORTS[index]
      index += 1
      fetchWithTimeout('http://127.0.0.1:' + port + '/health', PROBE_MS).then(function (response) {
        return response.json()
      }).then(function (health) {
        if (stopped) return
        if (matches(health)) {
          lastHealthAt = Date.now()
          navigate(health.port)
          return
        }
        if (health && health.ok === true && health.plugin === PLUGIN_ID) {
          var owner = String(health.workspace || '(未标注)')
          if (foreignWorkspaces.indexOf(owner) === -1) foreignWorkspaces.push(owner)
        }
        next()
      }, function (error) {
        fetchErrors += 1
        lastError = String((error && error.message) || error)
        next()
      })
    }
    next()
  }

  renderActions(false)
  probe()
})()