import { createRequire as __createRequire } from 'node:module';
const require = __createRequire(import.meta.url);

// src/server/index.mjs
import { existsSync as existsSync3 } from "node:fs";
import { join as join4 } from "node:path";
import { fileURLToPath } from "node:url";

// ../_shared/server-kit.mjs
import { createServer } from "node:http";
import { appendFileSync, existsSync as existsSync2, mkdirSync, readFileSync as readFileSync2, renameSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, extname, join as join2, normalize, resolve, sep } from "node:path";
import { createInterface } from "node:readline";
import { spawn, execFileSync as execFileSync2 } from "node:child_process";
import { randomUUID } from "node:crypto";
import { homedir as homedir2 } from "node:os";

// ../_shared/theme.mjs
import { existsSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

// ../_shared/theme-tokens.json
var theme_tokens_default = {
  $comment: "\u7531 _shared/extract-themes.mjs \u4ECE\u5E94\u7528 globals.css \u62BD\u53D6\u3002\u4E0D\u8981\u5728\u63D2\u4EF6\u91CC\u624B\u6539\u8272\u503C\uFF1B\u5E94\u7528\u4E3B\u9898\u6539\u4E86\u5C31\u91CD\u8DD1\u62BD\u53D6\u811A\u672C\u5E76\u91CD\u65B0\u6784\u5EFA\u63D2\u4EF6\u3002",
  source: "E:\\Proma\\default\\\u9879\u76EE\\proma-work\\oss-repo\\apps\\electron\\src\\renderer\\styles\\globals.css",
  generatedAt: "2026-11-20T02:56:56.607Z",
  blocks: {
    root: {
      "--background": "0 0% 100%",
      "--foreground": "0 0% 3.9%",
      "--sidebar-primary-foreground": "0 0% 17%",
      "--muted": "0 0% 96.1%",
      "--muted-foreground": "0 0% 45.1%",
      "--border": "0 0% 89.8%",
      "--input": "0 0% 89.8%",
      "--ring": "0 0% 3.9%",
      "--primary": "0 0% 9%",
      "--primary-foreground": "0 0% 98%",
      "--secondary": "0 0% 96.1%",
      "--secondary-foreground": "0 0% 9%",
      "--accent": "0 0% 96.1%",
      "--accent-foreground": "0 0% 9%",
      "--destructive": "0 84.2% 60.2%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsla(0, 80%, 60%, 0.12)",
      "--card": "0 0% 100%",
      "--card-foreground": "0 0% 3.9%",
      "--popover": "0 0% 100%",
      "--popover-foreground": "0 0% 3.9%",
      "--dialog": "0 0% 100%",
      "--dialog-foreground": "0 0% 3.9%",
      "--content-area": "0 0% 100%",
      "--sidebar-surface": "0 0% 95.3%",
      "--sidebar-list-surface": "0 0% 98.4%",
      "--tabbar-surface": "0 0% 95.3%",
      "--tab-indicator": "var(--primary)",
      "--sidebar-control-surface": "60 7% 93%",
      "--sidebar-control-surface-hover": "60 7% 90%",
      "--sidebar-control-stroke": "0 0% 9% / 0.10",
      "--input-surface": "60 14.3% 98.6%",
      "--tab-surface": "0 0% 100%",
      "--tooltip": "0 0% 15%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "0 0% 75%",
      "--code-bg": "var(--sidebar-surface)",
      "--dashed-border": "0 0% 9% / 0.35",
      "--dashed-border-hover": "0 0% 9% / 0.50",
      "--md-preview-font-size": "15px",
      "--reading-font-size-offset": "0px",
      "--chat-body-font-size": "var(--md-preview-font-size, 15px)",
      "--app-top-bar-height": "48px"
    },
    dark: {
      "--background": "0 0% 11%",
      "--foreground": "0 0% 98%",
      "--sidebar-primary-foreground": "0 0% 96%",
      "--muted": "0 0% 14.1%",
      "--muted-foreground": "0 0% 63.9%",
      "--border": "0 0% 16.5%",
      "--input": "0 0% 16.5%",
      "--ring": "0 0% 83.1%",
      "--primary": "0 0% 98%",
      "--primary-foreground": "0 0% 9%",
      "--secondary": "0 0% 14.1%",
      "--secondary-foreground": "0 0% 98%",
      "--accent": "0 0% 17.3%",
      "--accent-foreground": "0 0% 98%",
      "--destructive": "0 55% 45%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsl(0, 40%, 18%)",
      "--card": "0 0% 9.8%",
      "--card-foreground": "0 0% 98%",
      "--popover": "0 0% 12.5%",
      "--popover-foreground": "0 0% 98%",
      "--dialog": "0 0% 14.1%",
      "--dialog-foreground": "0 0% 98%",
      "--content-area": "0 0% 6.3%",
      "--sidebar-surface": "0 0% 11%",
      "--sidebar-list-surface": "0 0% 9%",
      "--tabbar-surface": "0 0% 11%",
      "--tab-indicator": "var(--primary)",
      "--sidebar-control-surface": "0 0% 14.1%",
      "--sidebar-control-surface-hover": "0 0% 17.3%",
      "--sidebar-control-stroke": "0 0% 100% / 0.10",
      "--input-surface": "0 0% 7.8%",
      "--tab-surface": "0 0% 6.3%",
      "--tooltip": "0 0% 20%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "0 0% 70%",
      "--code-bg": "210 13% 12%",
      "--dashed-border": "0 0% 98% / 0.25",
      "--dashed-border-hover": "0 0% 98% / 0.40"
    },
    "terminal-dark": {
      "--background": "100 6% 5%",
      "--foreground": "90 20% 65%",
      "--sidebar-primary-foreground": "90 25% 75%",
      "--content-area": "100 6% 6%",
      "--sidebar-surface": "100 6% 5%",
      "--sidebar-list-surface": "100 6% 7%",
      "--tabbar-surface": "100 6% 5%",
      "--tab-indicator": "100 40% 52%",
      "--sidebar-control-surface": "100 5% 12%",
      "--sidebar-control-surface-hover": "100 6% 16%",
      "--sidebar-control-stroke": "100 20% 55% / 0.12",
      "--input-surface": "100 6% 6.5%",
      "--tab-surface": "100 6% 6%",
      "--muted": "100 5% 10%",
      "--muted-foreground": "90 12% 48%",
      "--border": "90 10% 18%",
      "--primary": "100 30% 48%",
      "--primary-foreground": "100 6% 5%",
      "--secondary": "100 5% 10%",
      "--secondary-foreground": "90 20% 65%",
      "--accent": "70 20% 18%",
      "--accent-foreground": "70 35% 58%",
      "--ring": "100 35% 42%",
      "--card": "100 6% 7%",
      "--card-foreground": "90 20% 65%",
      "--input": "100 5% 10%",
      "--popover": "100 6% 8%",
      "--popover-foreground": "90 20% 65%",
      "--dialog": "100 6% 10%",
      "--dialog-foreground": "90 20% 65%",
      "--destructive": "10 35% 42%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsl(10, 25%, 15%)",
      "--tooltip": "100 8% 14%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "90 15% 48%",
      "--code-bg": "100 8% 4%",
      "--radius": "2px",
      "--dashed-border": "100 30% 48% / 0.25",
      "--dashed-border-hover": "100 30% 48% / 0.40"
    },
    "ocean-light": {
      "--background": "205 35% 94%",
      "--foreground": "210 30% 15%",
      "--content-area": "205 30% 97%",
      "--muted": "205 35% 88%",
      "--muted-foreground": "210 15% 39%",
      "--border": "205 30% 82%",
      "--primary": "205 50% 44%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "205 35% 91%",
      "--secondary-foreground": "210 30% 20%",
      "--accent": "205 35% 82%",
      "--accent-foreground": "205 50% 30%",
      "--ring": "205 50% 50%",
      "--card": "205 30% 97%",
      "--card-foreground": "210 30% 15%",
      "--input": "205 35% 91%",
      "--popover": "205 30% 97%",
      "--popover-foreground": "210 30% 15%",
      "--dialog": "205 28% 98%",
      "--dialog-foreground": "210 30% 15%",
      "--sidebar-surface": "205 35% 94%",
      "--sidebar-list-surface": "205 30% 96%",
      "--tabbar-surface": "205 35% 94%",
      "--tab-indicator": "205 50% 50%",
      "--sidebar-control-surface": "205 32% 90%",
      "--sidebar-control-surface-hover": "205 34% 87%",
      "--sidebar-control-stroke": "205 45% 34% / 0.12",
      "--input-surface": "205 32% 96%",
      "--tab-surface": "205 30% 97%",
      "--destructive": "0 70% 47%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsla(0, 80%, 60%, 0.12)",
      "--tooltip": "210 45% 18%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "210 20% 75%",
      "--code-bg": "var(--sidebar-surface)",
      "--dashed-border": "205 50% 50% / 0.30",
      "--dashed-border-hover": "205 50% 50% / 0.45"
    },
    "ocean-dark": {
      "--background": "210 12% 13%",
      "--foreground": "210 14% 92%",
      "--content-area": "210 14% 9%",
      "--sidebar-surface": "210 12% 13%",
      "--sidebar-list-surface": "210 12% 11%",
      "--tabbar-surface": "210 12% 13%",
      "--tab-indicator": "210 28% 38%",
      "--sidebar-control-surface": "210 12% 18%",
      "--sidebar-control-surface-hover": "210 13% 21%",
      "--sidebar-control-stroke": "210 18% 72% / 0.10",
      "--input-surface": "210 12% 10.5%",
      "--tab-surface": "210 14% 9%",
      "--muted": "210 12% 17%",
      "--muted-foreground": "210 10% 60%",
      "--border": "210 14% 24%",
      "--primary": "210 28% 47%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "210 12% 17%",
      "--secondary-foreground": "210 14% 92%",
      "--accent": "210 14% 22%",
      "--accent-foreground": "210 35% 70%",
      "--ring": "210 35% 60%",
      "--card": "210 8% 18%",
      "--card-foreground": "210 14% 92%",
      "--input": "210 12% 17%",
      "--popover": "210 12% 18%",
      "--popover-foreground": "210 14% 92%",
      "--dialog": "210 12% 21%",
      "--dialog-foreground": "210 14% 92%",
      "--destructive": "0 55% 50%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsl(0, 35%, 18%)",
      "--tooltip": "210 14% 24%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "210 14% 72%",
      "--code-bg": "210 30% 8%",
      "--dashed-border": "210 28% 48% / 0.35",
      "--dashed-border-hover": "210 28% 48% / 0.55"
    },
    "forest-light": {
      "--background": "84 24% 92%",
      "--foreground": "132 16% 18%",
      "--content-area": "80 26% 96%",
      "--muted": "82 18% 88%",
      "--muted-foreground": "96 8% 38%",
      "--border": "84 14% 78%",
      "--primary": "134 24% 38%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "82 20% 90%",
      "--secondary-foreground": "132 16% 22%",
      "--accent": "76 20% 84%",
      "--accent-foreground": "132 24% 28%",
      "--ring": "134 24% 42%",
      "--card": "80 26% 96%",
      "--card-foreground": "132 16% 18%",
      "--input": "82 20% 90%",
      "--popover": "80 26% 97%",
      "--popover-foreground": "132 16% 18%",
      "--dialog": "80 24% 95%",
      "--dialog-foreground": "132 16% 18%",
      "--sidebar-surface": "84 24% 92%",
      "--sidebar-list-surface": "82 22% 94%",
      "--tabbar-surface": "84 24% 92%",
      "--tab-indicator": "134 24% 38%",
      "--sidebar-control-surface": "82 20% 87%",
      "--sidebar-control-surface-hover": "82 18% 84%",
      "--sidebar-control-stroke": "132 20% 30% / 0.12",
      "--input-surface": "80 24% 95%",
      "--tab-surface": "80 26% 96%",
      "--destructive": "2 58% 48%",
      "--destructive-foreground": "0 0% 100%",
      "--stop-hover-bg": "hsla(2, 58%, 48%, 0.12)",
      "--tooltip": "132 18% 18%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "82 12% 68%",
      "--code-bg": "var(--sidebar-surface)",
      "--dashed-border": "134 24% 38% / 0.34",
      "--dashed-border-hover": "134 24% 38% / 0.50"
    },
    "forest-dark": {
      "--background": "150 8% 14%",
      "--foreground": "140 10% 92%",
      "--content-area": "150 10% 9%",
      "--sidebar-surface": "150 8% 14%",
      "--sidebar-list-surface": "150 9% 11.5%",
      "--tabbar-surface": "150 8% 14%",
      "--tab-indicator": "150 22% 42%",
      "--sidebar-control-surface": "150 9% 17%",
      "--sidebar-control-surface-hover": "150 10% 20%",
      "--sidebar-control-stroke": "140 14% 72% / 0.10",
      "--input-surface": "150 9% 10.5%",
      "--tab-surface": "150 10% 9%",
      "--muted": "150 10% 17%",
      "--muted-foreground": "145 8% 60%",
      "--border": "150 12% 25%",
      "--primary": "145 25% 40%",
      "--primary-foreground": "0 0% 100%",
      "--secondary": "150 10% 17%",
      "--secondary-foreground": "140 10% 92%",
      "--accent": "150 12% 22%",
      "--accent-foreground": "145 35% 65%",
      "--ring": "145 35% 55%",
      "--card": "150 10% 17%",
      "--card-foreground": "140 10% 92%",
      "--input": "150 10% 17%",
      "--popover": "150 10% 19%",
      "--popover-foreground": "140 10% 92%",
      "--dialog": "150 10% 22%",
      "--dialog-foreground": "140 10% 92%",
      "--destructive": "0 55% 50%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsl(0, 35%, 18%)",
      "--tooltip": "150 14% 24%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "140 10% 70%",
      "--code-bg": "150 20% 8%",
      "--dashed-border": "145 25% 42% / 0.35",
      "--dashed-border-hover": "145 25% 42% / 0.55"
    },
    "slate-light": {
      "--background": "40 6% 88%",
      "--foreground": "40 8% 18%",
      "--content-area": "40 8% 94%",
      "--muted": "40 6% 85%",
      "--muted-foreground": "40 5% 36%",
      "--border": "40 6% 80%",
      "--primary": "18 20% 67%",
      "--primary-foreground": "40 8% 18%",
      "--secondary": "40 6% 90%",
      "--secondary-foreground": "40 8% 22%",
      "--accent": "40 6% 86%",
      "--accent-foreground": "40 10% 30%",
      "--ring": "18 20% 67%",
      "--card": "40 8% 96%",
      "--card-foreground": "40 8% 18%",
      "--input": "40 6% 90%",
      "--popover": "40 8% 96%",
      "--popover-foreground": "40 8% 18%",
      "--dialog": "40 8% 94%",
      "--dialog-foreground": "40 8% 18%",
      "--sidebar-surface": "40 6% 92%",
      "--sidebar-list-surface": "40 7% 93%",
      "--tabbar-surface": "40 6% 92%",
      "--tab-indicator": "18 24% 52%",
      "--sidebar-control-surface": "40 6% 88%",
      "--sidebar-control-surface-hover": "40 6% 86%",
      "--sidebar-control-stroke": "40 10% 28% / 0.11",
      "--input-surface": "40 7% 93%",
      "--tab-surface": "40 8% 94%",
      "--destructive": "0 65% 50%",
      "--destructive-foreground": "0 0% 100%",
      "--stop-hover-bg": "hsla(0, 60%, 50%, 0.12)",
      "--tooltip": "40 8% 20%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "40 5% 55%",
      "--code-bg": "var(--sidebar-surface)",
      "--dashed-border": "18 20% 50% / 0.40",
      "--dashed-border-hover": "18 20% 50% / 0.55"
    },
    "slate-dark": {
      "--background": "260 6% 12%",
      "--foreground": "30 10% 90%",
      "--content-area": "270 8% 9%",
      "--sidebar-surface": "260 6% 12%",
      "--sidebar-list-surface": "260 6% 10.5%",
      "--tabbar-surface": "260 6% 12%",
      "--tab-indicator": "15 25% 68%",
      "--sidebar-control-surface": "260 7% 18%",
      "--sidebar-control-surface-hover": "260 8% 21%",
      "--sidebar-control-stroke": "30 12% 74% / 0.10",
      "--input-surface": "260 6% 10%",
      "--tab-surface": "270 8% 9%",
      "--muted": "260 6% 16%",
      "--muted-foreground": "30 8% 60%",
      "--border": "260 8% 26%",
      "--primary": "15 25% 68%",
      "--primary-foreground": "270 8% 9%",
      "--secondary": "260 5% 18%",
      "--secondary-foreground": "30 10% 88%",
      "--accent": "200 12% 22%",
      "--accent-foreground": "200 25% 75%",
      "--ring": "15 45% 72%",
      "--card": "260 6% 13%",
      "--card-foreground": "30 10% 90%",
      "--input": "260 6% 16%",
      "--popover": "260 6% 15%",
      "--popover-foreground": "30 10% 90%",
      "--dialog": "260 5% 16%",
      "--dialog-foreground": "30 10% 90%",
      "--destructive": "0 45% 50%",
      "--destructive-foreground": "0 0% 98%",
      "--stop-hover-bg": "hsl(0, 25%, 20%)",
      "--tooltip": "260 8% 22%",
      "--tooltip-foreground": "0 0% 98%",
      "--tooltip-muted": "30 8% 65%",
      "--code-bg": "270 10% 10%",
      "--dashed-border": "15 25% 68% / 0.30",
      "--dashed-border-hover": "15 25% 68% / 0.45"
    }
  }
};

// ../_shared/theme.mjs
var SETTINGS_PATH = join(homedir(), ".proma", "settings.json");
var tokensCache = null;
function loadTokens() {
  if (tokensCache) return tokensCache;
  tokensCache = theme_tokens_default && theme_tokens_default.blocks ? theme_tokens_default : { blocks: { root: {} } };
  return tokensCache;
}
var settingsCache = { at: 0, value: null };
function readSettings() {
  const now = Date.now();
  if (settingsCache.value && now - settingsCache.at < 2e3) return settingsCache.value;
  let value = {};
  try {
    value = JSON.parse(readFileSync(SETTINGS_PATH, "utf8"));
  } catch {
    value = {};
  }
  settingsCache = { at: now, value };
  return value;
}
var systemDarkCache = { at: 0, value: null };
function systemPrefersDark() {
  const now = Date.now();
  if (systemDarkCache.value !== null && now - systemDarkCache.at < 3e4) return systemDarkCache.value;
  let dark = true;
  if (process.platform === "win32") {
    try {
      const out = execFileSync(
        "reg",
        ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize", "/v", "AppsUseLightTheme"],
        { encoding: "utf8", timeout: 3e3 }
      );
      const match = /AppsUseLightTheme\s+REG_DWORD\s+0x([0-9a-f]+)/i.exec(out);
      if (match) dark = Number.parseInt(match[1], 16) === 0;
    } catch {
    }
  } else if (process.platform === "darwin") {
    try {
      const out = execFileSync("defaults", ["read", "-g", "AppleInterfaceStyle"], { encoding: "utf8", timeout: 3e3 });
      dark = out.trim().toLowerCase() === "dark";
    } catch {
      dark = false;
    }
  }
  systemDarkCache = { at: now, value: dark };
  return dark;
}
function resolveTheme() {
  const tokens = loadTokens();
  const settings = readSettings();
  const mode = String(settings.themeMode ?? "dark");
  const style = String(settings.themeStyle ?? "default");
  let resolved;
  if (mode === "light") resolved = "light";
  else if (mode === "dark") resolved = "dark";
  else if (mode === "special") {
    if (tokens.blocks[style]) resolved = style.includes("light") ? "light" : "dark";
    else resolved = systemPrefersDark() ? "dark" : "light";
  } else {
    resolved = systemPrefersDark() ? "dark" : "light";
  }
  const vars = { ...tokens.blocks.root ?? {} };
  if (resolved === "dark" && tokens.blocks.dark) Object.assign(vars, tokens.blocks.dark);
  if (mode === "special" && tokens.blocks[style]) Object.assign(vars, tokens.blocks[style]);
  return {
    mode,
    style,
    resolved,
    className: resolved === "dark" ? "dark" : "light",
    vars,
    source: `${SETTINGS_PATH} \u2192 themeMode=${mode} themeStyle=${style}`
  };
}

// ../_shared/server-kit.mjs
var MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8"
};
var MAX_BODY_BYTES = 16 * 1024 * 1024;
var LOG_ROTATE_BYTES = 2 * 1024 * 1024;
function createLogger(dataDir) {
  const logDir = join2(dataDir, "logs");
  mkdirSync(logDir, { recursive: true });
  const logFile = join2(logDir, "server.log");
  return function log(line) {
    const text = `[${(/* @__PURE__ */ new Date()).toISOString()}] ${line}
`;
    process.stderr.write(text);
    try {
      if (existsSync2(logFile) && statSync(logFile).size > LOG_ROTATE_BYTES) {
        try {
          renameSync(logFile, `${logFile}.1`);
        } catch {
        }
      }
      appendFileSync(logFile, text);
    } catch {
    }
  };
}
var LOOPBACK_HOST = /^(127\.0\.0\.1|localhost):(\d+)$/;
function isTrustedRequest(request2, selfPort) {
  const port = Number(selfPort);
  if (!Number.isFinite(port) || port <= 0) return false;
  const host = String(request2?.headers?.host ?? "");
  const hostMatch = LOOPBACK_HOST.exec(host);
  if (!hostMatch) return false;
  if (Number(hostMatch[2]) !== port) return false;
  const origin = request2?.headers?.origin;
  if (origin === void 0) return true;
  if (origin === "null") return true;
  let parsed;
  try {
    parsed = new URL(String(origin));
  } catch {
    return false;
  }
  if (parsed.hostname !== "127.0.0.1" && parsed.hostname !== "localhost") return false;
  if (Number(parsed.port) !== port) return false;
  if (String(request2?.headers?.["sec-fetch-site"] ?? "") === "cross-site") return false;
  return true;
}
function resolveWorkspaceSlug(dataDir) {
  const fromEnv = String(process.env.PROMA_WORKSPACE_SLUG ?? "").trim();
  if (fromEnv) return fromEnv;
  const normalized = String(dataDir ?? "").split(/[/\\]/).join("/");
  const match = /agent-workspaces\/([^/]+)\//.exec(normalized);
  return match ? match[1] : null;
}
var PRIMARY_STALE_MS = 18e4;
var PRIMARY_HEARTBEAT_MS = 6e4;
function primaryFilePath(pluginId) {
  return join2(homedir2(), ".proma", "plugin-runtime", pluginId, "primary.json");
}
function isPidAlive(pid) {
  const value = Number(pid);
  if (!Number.isInteger(value) || value <= 0) return false;
  if (value === process.pid) return true;
  try {
    process.kill(value, 0);
    return true;
  } catch (error) {
    return error?.code === "EPERM";
  }
}
function readLivePrimary(file) {
  let value;
  try {
    value = JSON.parse(readFileSync2(file, "utf8"));
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const heartbeatAt = Number(value.heartbeatAt);
  const pid = Number(value.pid);
  if (!isPidAlive(pid)) return null;
  if (!Number.isFinite(heartbeatAt) || Date.now() - heartbeatAt > PRIMARY_STALE_MS) return null;
  return value;
}
function claimPrimary(file, payload) {
  mkdirSync(dirname(file), { recursive: true });
  const live = readLivePrimary(file);
  if (live) return null;
  const record = { ...payload, heartbeatAt: Date.now() };
  writeFileSync(file, JSON.stringify(record, null, 2), "utf8");
  let confirmed;
  try {
    confirmed = JSON.parse(readFileSync2(file, "utf8"));
  } catch {
    return null;
  }
  if (confirmed?.instanceId !== payload.instanceId) return null;
  const timer = setInterval(() => {
    try {
      const current = JSON.parse(readFileSync2(file, "utf8"));
      if (current?.instanceId !== payload.instanceId) {
        clearInterval(timer);
        return;
      }
      current.heartbeatAt = Date.now();
      writeFileSync(file, JSON.stringify(current, null, 2), "utf8");
    } catch {
    }
  }, PRIMARY_HEARTBEAT_MS);
  timer.unref?.();
  return {
    stop() {
      clearInterval(timer);
      try {
        const current = JSON.parse(readFileSync2(file, "utf8"));
        if (current?.instanceId === payload.instanceId && Number(current?.pid) === process.pid) {
          unlinkSync(file);
        }
      } catch {
      }
    }
  };
}
function readJson(path, fallback) {
  try {
    return JSON.parse(readFileSync2(path, "utf8"));
  } catch {
    return fallback;
  }
}
function createPrefsStore(dataDir) {
  const file = join2(dataDir, "panel-prefs.json");
  let cache = readJson(file, {});
  return {
    read() {
      return cache;
    },
    patch(partial) {
      cache = { ...cache, ...partial ?? {} };
      try {
        mkdirSync(dataDir, { recursive: true });
        const tmp = `${file}.tmp`;
        writeFileSync(tmp, JSON.stringify(cache, null, 2), "utf8");
        renameSync(tmp, file);
      } catch {
      }
      return cache;
    }
  };
}
function serveStatic(root, pathname) {
  const decoded = decodeURIComponent(pathname);
  const target = normalize(join2(root, decoded));
  const rootResolved = resolve(root);
  const targetResolved = resolve(target);
  if (targetResolved !== rootResolved && !targetResolved.startsWith(rootResolved + sep)) return null;
  if (!existsSync2(targetResolved) || !statSync(targetResolved).isFile()) return null;
  const body = readFileSync2(targetResolved);
  return { type: MIME[extname(targetResolved).toLowerCase()] ?? "application/octet-stream", body };
}
function readBody(request2) {
  return new Promise((resolvePromise) => {
    const chunks = [];
    let size = 0;
    request2.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        request2.destroy();
        resolvePromise("");
        return;
      }
      chunks.push(chunk);
    });
    request2.on("end", () => resolvePromise(Buffer.concat(chunks).toString("utf8")));
    request2.on("error", () => resolvePromise(""));
  });
}
function writeClipboard(text, tmpDir) {
  try {
    if (process.platform === "win32") {
      mkdirSync(tmpDir, { recursive: true });
      const file = join2(tmpDir, "clipboard.txt");
      writeFileSync(file, text, "utf8");
      const escaped = file.replace(/'/g, "''");
      execFileSync2(
        "powershell",
        ["-NoProfile", "-NonInteractive", "-Command", `Set-Clipboard -Value ([IO.File]::ReadAllText('${escaped}', [Text.Encoding]::UTF8))`],
        { timeout: 8e3, windowsHide: true }
      );
    } else if (process.platform === "darwin") {
      execFileSync2("pbcopy", [], { input: text, timeout: 8e3 });
    } else {
      try {
        execFileSync2("xclip", ["-selection", "clipboard"], { input: text, timeout: 8e3 });
      } catch {
        execFileSync2("wl-copy", [], { input: text, timeout: 8e3 });
      }
    }
    return true;
  } catch {
    return false;
  }
}
function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}
function buildOpenTargetCommand(target, platform = process.platform) {
  const value = String(target ?? "");
  if (platform === "win32") {
    return {
      command: "powershell",
      args: ["-NoProfile", "-NonInteractive", "-Command", `Start-Process -FilePath ${psQuote(value)}`]
    };
  }
  if (platform === "darwin") return { command: "open", args: [value] };
  return { command: "xdg-open", args: [value] };
}
function openExternal(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
  } catch {
    return false;
  }
  try {
    const { command, args } = buildOpenTargetCommand(url);
    spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true }).unref();
    return true;
  } catch {
    return false;
  }
}
async function startService(options) {
  const {
    plugin,
    version,
    portBase,
    portTries = 10,
    dataDir,
    appDir = null,
    tools: tools2 = [],
    callTool: callTool2,
    rpc: rpc2 = {},
    handleExtraRoute = null,
    singleInstance = false,
    onPrimary = null
  } = options;
  const log = createLogger(dataDir);
  const prefs = createPrefsStore(dataDir);
  const startedAt = Date.now();
  const instanceId = randomUUID();
  const workspace = resolveWorkspaceSlug(dataDir);
  let boundPort = null;
  let shuttingDown = false;
  let primaryHandle = null;
  function releasePrimary() {
    if (!primaryHandle) return;
    try {
      primaryHandle.stop();
    } catch {
    }
    primaryHandle = null;
  }
  const ctx = { plugin, version, dataDir, log, prefs, instanceId, workspace, getPort: () => boundPort };
  const server = createServer(async (request2, response) => {
    const url = new URL(request2.url ?? "/", `http://127.0.0.1:${boundPort ?? 0}`);
    const headers = {
      "access-control-allow-origin": request2.headers.origin ?? "*",
      "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-credentials": "true",
      "cache-control": "no-store"
    };
    const send = (status, type, body) => {
      response.writeHead(status, { ...headers, "content-type": type });
      response.end(body);
    };
    if (request2.method === "OPTIONS") {
      response.writeHead(204, headers);
      response.end();
      return;
    }
    if (!isTrustedRequest(request2, boundPort)) {
      log(`\u62D2\u7EDD\u4E0D\u53EF\u4FE1\u8BF7\u6C42\uFF1A${request2.method} ${url.pathname} host=${request2.headers.host ?? "-"} origin=${request2.headers.origin ?? "-"} site=${request2.headers["sec-fetch-site"] ?? "-"}`);
      send(403, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: "forbidden" }));
      return;
    }
    if (request2.method === "POST") request2.rawBody = await readBody(request2);
    if (handleExtraRoute) {
      try {
        if (handleExtraRoute(request2, url, { send, ctx })) return;
      } catch (error) {
        log(`extra route \u5931\u8D25: ${error?.message ?? error}`);
        send(500, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: String(error?.message ?? error) }));
        return;
      }
    }
    if (url.pathname === "/health") {
      send(200, "application/json; charset=utf-8", JSON.stringify({
        ok: true,
        plugin,
        version,
        port: boundPort,
        pid: process.pid,
        uptimeMs: Date.now() - startedAt,
        workspace,
        instanceId
      }));
      return;
    }
    if (url.pathname === "/rpc") {
      if (request2.method !== "POST") {
        send(405, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: "use POST" }));
        return;
      }
      let payload;
      try {
        payload = JSON.parse(String(request2.rawBody ?? "{}"));
      } catch {
        send(400, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: "bad json" }));
        return;
      }
      const method = String(payload?.method ?? "");
      const args = payload?.args ?? {};
      try {
        if (method === "system.health") {
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: { plugin, version, port: boundPort } }));
          return;
        }
        if (method === "system.openExternal") {
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: { opened: openExternal(String(args?.url ?? "")) } }));
          return;
        }
        if (method === "system.prefs.get") {
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: prefs.read() }));
          return;
        }
        if (method === "system.prefs.patch") {
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: prefs.patch(args) }));
          return;
        }
        if (method === "system.clipboard.write") {
          const text = typeof args?.text === "string" ? args.text : "";
          const written = text.length > 0 && writeClipboard(text, dataDir);
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: { written } }));
          return;
        }
        if (method === "system.theme") {
          send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: resolveTheme() }));
          return;
        }
        const handler = rpc2[method];
        if (!handler) {
          send(404, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: `unknown rpc method: ${method}` }));
          return;
        }
        const result = await handler(args, ctx);
        send(200, "application/json; charset=utf-8", JSON.stringify({ ok: true, result: result ?? null }));
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        log(`rpc ${method} \u5931\u8D25: ${message}`);
        send(200, "application/json; charset=utf-8", JSON.stringify({ ok: false, error: message }));
      }
      return;
    }
    if (url.pathname === "/app" || url.pathname === "/app/") {
      const index = appDir ? serveStatic(appDir, "/index.html") : null;
      if (!index) {
        send(503, "text/html; charset=utf-8", "<p>\u9762\u677F\u9759\u6001\u8D44\u6E90\u7F3A\u5931\uFF08appDir \u672A\u914D\u7F6E\u6216\u672A\u6784\u5EFA\uFF09\u3002</p>");
        return;
      }
      send(200, index.type, index.body);
      return;
    }
    if (url.pathname.startsWith("/app/")) {
      const asset = appDir ? serveStatic(appDir, url.pathname.slice("/app".length)) : null;
      if (!asset) {
        send(404, "text/plain; charset=utf-8", "not found");
        return;
      }
      send(200, asset.type, asset.body);
      return;
    }
    send(404, "text/plain; charset=utf-8", "not found");
  });
  function sendMcp(message) {
    process.stdout.write(`${JSON.stringify(message)}
`);
  }
  async function handleMcp(request2) {
    const { id, method, params } = request2;
    switch (method) {
      case "initialize":
        sendMcp({
          jsonrpc: "2.0",
          id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: { tools: {} },
            serverInfo: { name: `plugin-${plugin}`, version }
          }
        });
        return;
      case "tools/list":
        sendMcp({ jsonrpc: "2.0", id, result: { tools: tools2 } });
        return;
      case "ping":
        sendMcp({ jsonrpc: "2.0", id, result: {} });
        return;
      case "tools/call": {
        const name = String(params?.name ?? "");
        const args = params?.arguments ?? {};
        try {
          const value = await callTool2(name, args, ctx);
          const text = typeof value === "string" ? value : JSON.stringify(value);
          sendMcp({
            jsonrpc: "2.0",
            id,
            result: {
              content: [{ type: "text", text }],
              ...value && typeof value === "object" ? { structuredContent: value } : {}
            }
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          log(`MCP \u5DE5\u5177 ${name} \u5931\u8D25: ${message}`);
          sendMcp({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify({ ok: false, error: message }) }], isError: true } });
        }
        return;
      }
      default:
        sendMcp({ jsonrpc: "2.0", id, error: { code: -32601, message: `\u672A\u5B9E\u73B0\u7684\u65B9\u6CD5: ${method}` } });
    }
  }
  const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let request2;
    try {
      request2 = JSON.parse(trimmed);
    } catch {
      return;
    }
    if (request2.id === void 0 || request2.id === null) return;
    void handleMcp(request2);
  });
  rl.on("close", () => {
    if (shuttingDown) return;
    shuttingDown = true;
    log("\u5BBF\u4E3B stdin \u5DF2\u5173\u95ED\uFF0C\u8FDB\u7A0B\u9000\u51FA");
    releasePrimary();
    try {
      server.close();
    } catch {
    }
    process.exit(0);
  });
  process.on("SIGTERM", () => {
    log("\u6536\u5230 SIGTERM\uFF0C\u8FDB\u7A0B\u9000\u51FA");
    releasePrimary();
    process.exit(0);
  });
  process.on("uncaughtException", (error) => {
    log(`\u672A\u6355\u83B7\u5F02\u5E38: ${error?.stack ?? error}`);
  });
  process.on("unhandledRejection", (error) => {
    log(`\u672A\u5904\u7406\u7684 rejection: ${error?.message ?? error}`);
  });
  function listen(port) {
    return new Promise((resolvePromise, rejectPromise) => {
      const onError = (error) => {
        server.removeListener("listening", onListening);
        rejectPromise(error);
      };
      const onListening = () => {
        server.removeListener("error", onError);
        resolvePromise(port);
      };
      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(port, "127.0.0.1");
    });
  }
  for (let offset = 0; offset < portTries; offset += 1) {
    const candidate = portBase + offset;
    try {
      boundPort = await listen(candidate);
      break;
    } catch (error) {
      log(`\u7AEF\u53E3 ${candidate} \u4E0D\u53EF\u7528\uFF08${error?.code ?? error}\uFF09\uFF0C\u987A\u5EF6`);
    }
  }
  if (boundPort === null) {
    log("\u7AEF\u53E3\u533A\u95F4\u5168\u90E8\u4E0D\u53EF\u7528\uFF1A\u9762\u677F\u540E\u7AEF\u4E0D\u53EF\u7528\uFF0CMCP \u4ECD\u53EF\u7528");
  } else {
    log(`\u5DF2\u76D1\u542C http://127.0.0.1:${boundPort}/app/  pid=${process.pid}  data=${dataDir}`);
    log(`workspace=${workspace ?? "(\u672A\u8BC6\u522B)"}  instance=${instanceId}`);
    if (singleInstance) {
      const handle = claimPrimary(primaryFilePath(plugin), {
        pid: process.pid,
        port: boundPort,
        workspace,
        instanceId
      });
      if (handle) {
        primaryHandle = handle;
        log("\u5DF2\u6210\u4E3A primary\uFF1A\u540E\u53F0\u8C03\u5EA6\u5668\u7531\u672C\u8FDB\u7A0B\u8FD0\u884C");
        try {
          onPrimary?.();
        } catch (error) {
          log(`onPrimary \u56DE\u8C03\u5931\u8D25: ${error?.message ?? error}`);
        }
      } else {
        log("\u5DF2\u6709\u6D3B\u8DC3 primary\uFF1A\u672C\u8FDB\u7A0B\u53EA\u63D0\u4F9B MCP/\u9762\u677F\uFF0C\u4E0D\u8DD1\u540E\u53F0\u8C03\u5EA6\u5668");
      }
    }
  }
  return { port: boundPort, ctx, log };
}

// src/server/db.mjs
import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { mkdirSync as mkdirSync2 } from "node:fs";
import { join as join3 } from "node:path";

// src/server/judge.mjs
var OBTAIN_MODES = ["free", "conditional", "lottery", "trial", "promo", "paid"];
var OBTAIN_LABELS = {
  free: "\u76F4\u63A5\u53EF\u9886",
  conditional: "\u6709\u6761\u4EF6",
  lottery: "\u62BD\u5956",
  trial: "\u8BD5\u7528",
  promo: "\u63A8\u5E7F",
  paid: "\u9700\u4ED8\u8D39"
};
var CLEAN_OBTAIN = ["free", "conditional"];
var OBTAIN_FACTOR = { free: 1, conditional: 0.9, trial: 0.6, lottery: 0.5, paid: 0.45, promo: 0.3 };
var FREE_HINT = /免费|白嫖|白送|白给|0\s*元|零元|\bfree\b/i;
function guessObtain(title, summary = "") {
  const t = `${title ?? ""} ${summary ?? ""}`.slice(0, 800);
  if (/抽奖|抽\s*\d+\s*(份|个|名|位)|抽个|抽一个|抽取|随机送|开奖|中奖|摇号|锦鲤|抽名额|\bgiveaway\b|\braffle\b|\blottery\b/i.test(t)) return "lottery";
  if (/招募|代理|加盟|我们的服务|自营|软广|推广位|商务合作|招商|诚招|带货|分成|返利|\baff\b|\bsponsored\b|注册送.{0,12}(充值|首充)|充值才/i.test(t)) return "promo";
  if (/试用|免费体验\s*\d+\s*天|首月免费|首月\s*\d|体验期|试用期|体验卡|\d+\s*天免费|免费\s*\d+\s*天|\bfree\s+trial\b|\btrial\b|\bfirst\s+month\b/i.test(t)) return "trial";
  if (/回帖|盖楼|转发|关注.{0,6}领|邀请|拉新|实名|绑卡|下单|首单|充值|发帖|评论.{0,6}领|签到.{0,6}领|分享.{0,6}得|学生认证|\breferral\b|\binvite\b/i.test(t)) return "conditional";
  if (!FREE_HINT.test(t) && /[$¥￥]\s*\d|\d+\s*元|付费|\bpaid\b|折扣|优惠码|\d+\s*折|\bdiscount\b|\bcoupon\b/i.test(t)) return "paid";
  return "free";
}
var NOISE_TITLE = /^(怎样|怎么|如何|哪里|哪个|为什么|为何)|请问|有没有|求推荐|求一个|值得买吗|不够用|用完了|失效了|吐槽|后悔|谁有|求个|求购|哪有|求助|求带|有人知道|怎么弄|能白嫖吗|吗\s*[?？]?\s*$|[?？]\s*$/i;
function isNoiseTitle(title) {
  const t = String(title ?? "").trim();
  if (!t) return false;
  if (/^(如何|怎么|怎样)/.test(t) && /教程|攻略|步骤|指南/.test(t) && !/请问|求助|有没有|失效|[?？]/.test(t)) return false;
  return NOISE_TITLE.test(t);
}
var LURE_RE = /加微|加v(?![a-z0-9])|vx[:：]|wx[:：]|私信|私聊|评论区扣|扣\s*1|进群|加群|关注后私|\bdm\s+me\b|link\s+in\s+bio/i;
function penaltyFactor(title, summary = "") {
  const notes = [];
  let factor = 1;
  const t = String(title ?? "");
  if (isNoiseTitle(t)) {
    factor *= 0.6;
    notes.push("\u7591\u95EE/\u6C42\u52A9 \xD70.6");
  }
  if (LURE_RE.test(`${t} ${summary ?? ""}`)) {
    factor *= 0.6;
    notes.push("\u5F15\u6D41\u8BDD\u672F \xD70.6");
  }
  if (t && t.trim().length < 6) {
    factor *= 0.72;
    notes.push("\u6807\u9898\u8FC7\u77ED \xD70.72");
  }
  return { factor: Math.max(0.15, factor), notes };
}
var QUALITY_CURVE = { 1: 8, 2: 30, 3: 55, 4: 80, 5: 100 };
var QUALITY_WEIGHT = 0.55;
function round1(n) {
  return Math.round(n * 10) / 10;
}
function clamp(n, lo = 0, hi = 100) {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}
function finalScore({ heat, category, obtain = null, aiKeep = null, aiQuality = null, title = "", summary = "" }) {
  const h = clamp(Number(heat) || 0);
  if (aiKeep === 0 || aiKeep === false) {
    return { total: Math.min(round1(h * 0.25), 25), heat: h, quality: null, obtainFactor: 1, penalty: 0.25, notes: ["\u4E8C\u5BA1\u5224\u5426"] };
  }
  const notes = [];
  let base = h;
  let quality = null;
  const q = Number(aiQuality);
  if (aiQuality != null && Number.isFinite(q)) {
    const star = Math.min(5, Math.max(1, Math.round(q)));
    quality = QUALITY_CURVE[star];
    base = h * (1 - QUALITY_WEIGHT) + quality * QUALITY_WEIGHT;
    notes.push(`\u4E8C\u5BA1 ${star} \u661F`);
  }
  const obtainFactor = category === "freebie" && obtain ? OBTAIN_FACTOR[obtain] ?? 1 : 1;
  if (obtainFactor < 1) notes.push(`${OBTAIN_LABELS[obtain] ?? obtain} \xD7${obtainFactor}`);
  const penalty = penaltyFactor(title, summary);
  notes.push(...penalty.notes);
  return {
    total: clamp(round1(base * obtainFactor * penalty.factor)),
    heat: h,
    quality,
    obtainFactor,
    penalty: penalty.factor,
    notes
  };
}
var REVIEW_RUBRIC = [
  "\u9010\u6761\u5224\u65AD\uFF0C\u6BCF\u6761\u8F93\u51FA { id, keep, category, obtain, quality, reason }\u3002",
  "\u5224\u65AD\u4F9D\u636E\u662F\u5E16\u5B50\u672C\u8EAB\u7684\u5185\u5BB9\uFF0C\u4E0D\u662F\u6765\u6E90\u540D\u79F0\uFF0C\u4E5F\u4E0D\u662F\u6807\u9898\u91CC\u6709\u6CA1\u6709\u300C\u514D\u8D39 / \u989D\u5EA6 / \u4F1A\u5458\u300D\u8FD9\u7C7B\u8BCD\u3002",
  "keep\uFF1A\u5BF9\u8FFD\u8E2A AI \u5DE5\u5177\u3001\u6A21\u578B\u3001\u5F00\u6E90\u9879\u76EE\u3001\u514D\u8D39\u989D\u5EA6\u7684\u4EBA\u6709\u6CA1\u6709\u4FE1\u606F\u4EF7\u503C\u3002\u7EAF\u704C\u6C34\u3001\u65E0\u5173\u8BDD\u9898\u3001\u5E7F\u544A\u5F15\u6D41\u5224 false\u3002",
  "category\uFF1Afreebie / model / oss / tool / paper / tutorial / hotspot / discussion / other \u4E4B\u4E00\u3002",
  "  - freebie \u5FC5\u987B\u6709\u660E\u786E\u53EF\u9886\u53D6\u6216\u53EF\u514D\u8D39\u4F7F\u7528\u7684\u5BF9\u8C61\uFF1B\u53EA\u51FA\u73B0\u514D\u8D39\u3001\u989D\u5EA6\u3001\u4F1A\u5458\u7B49\u5B57\u773C\u4E0D\u7B97\u3002",
  "  - \u6D4B\u8BC4\u3001\u6A2A\u8BC4\u3001\u4F7F\u7528\u611F\u53D7\u3001\u9009\u8D2D\u79D1\u666E\u3001\u699C\u5355\u63A8\u8350\u4E0D\u662F freebie\uFF0C\u5F52 tutorial \u6216 discussion\u3002",
  "  - oss \u5FC5\u987B\u6709\u5F00\u6E90\u4F9D\u636E\uFF08\u4ED3\u5E93\u94FE\u63A5\u3001\u5F00\u6E90\u534F\u8BAE\u3001\u6E90\u7801\uFF09\uFF1B\u53EA\u6709\u7248\u672C\u53F7\u4E0D\u7B97\u3002",
  "  - \u63D0\u95EE\u6C42\u52A9\u3001\u7ECF\u9A8C\u4EA4\u6D41\u5F52 discussion\u3002",
  "obtain\uFF08\u4EC5 freebie \u9700\u8981\u586B\uFF0C\u5176\u4F59\u7559\u7A7A\uFF09\uFF1A",
  "  free \u70B9\u5F00\u5C31\u80FD\u9886 / conditional \u9700\u8981\u6CE8\u518C\u3001\u5B9E\u540D\u3001\u56DE\u5E16\u3001\u9080\u8BF7\u3001\u7B7E\u5230\u7B49\u660E\u786E\u52A8\u4F5C / lottery \u62BD\u5956\u6216\u968F\u673A\u540D\u989D /",
  "  trial \u5230\u671F\u6536\u8D39\u7684\u8BD5\u7528 / promo \u5546\u5BB6\u63A8\u5E7F\u5F15\u6D41\uFF08\u5982\u300C\u6CE8\u518C\u9001\u4F53\u9A8C\u91D1\u4F46\u5145\u503C\u624D\u80FD\u7528\u300D\uFF09/ paid \u9700\u8981\u4ED8\u94B1\u3002",
  "quality\uFF1A1\u20135 \u661F\u30025 = \u5F53\u5929\u5C31\u8BE5\u770B\u7684\u91CD\u8981\u4FE1\u606F\uFF1B3 = \u4E00\u822C\u6709\u7528\uFF1B1 = \u57FA\u672C\u6CA1\u4EF7\u503C\u3002",
  "reason\uFF1A\u4E00\u53E5\u4E2D\u6587\uFF0C\u8BF4\u6E05\u695A\u4F9D\u636E\uFF08\u9001\u4EC0\u4E48\u3001\u4EC0\u4E48\u6761\u4EF6\u3001\u4E3A\u4EC0\u4E48\u4E0D\u7B97\uFF09\u3002"
].join("\n");

// src/server/db.mjs
var CATEGORIES = [
  "freebie",
  // 免费福利 / 白嫖 / 额度
  "model",
  // 模型发布 / 权重 / benchmark
  "oss",
  // 开源项目 / 仓库
  "tool",
  // 工具 / CLI / 客户端 / 插件
  "paper",
  // 论文 / 研究
  "tutorial",
  // 教程 / 实践 / 踩坑
  "hotspot",
  // 行业热点 / 融资 / 争议
  "discussion",
  // 泛讨论 / 求助
  "other"
];
var CATEGORY_LABELS = {
  freebie: "\u514D\u8D39\u798F\u5229",
  model: "\u6A21\u578B\u53D1\u5E03",
  oss: "\u5F00\u6E90\u9879\u76EE",
  tool: "\u5DE5\u5177\u65B0\u54C1",
  paper: "\u8BBA\u6587\u7814\u7A76",
  tutorial: "\u6559\u7A0B\u5B9E\u8DF5",
  hotspot: "\u884C\u4E1A\u70ED\u70B9",
  discussion: "\u8BA8\u8BBA\u6C42\u52A9",
  other: "\u5176\u4ED6"
};
var SCHEMA = `
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS items (
  id           TEXT PRIMARY KEY,
  source       TEXT NOT NULL,
  source_id    TEXT NOT NULL,
  url          TEXT NOT NULL,
  url_key      TEXT NOT NULL,
  title        TEXT NOT NULL,
  author       TEXT,
  summary      TEXT,
  category     TEXT NOT NULL DEFAULT 'other',
  tags         TEXT NOT NULL DEFAULT '[]',
  score        REAL NOT NULL DEFAULT 0,
  engagement   TEXT NOT NULL DEFAULT '{}',
  fingerprint  TEXT,
  tokens       TEXT,
  cluster_id   TEXT,
  posted_at    INTEGER,
  expires_at   INTEGER,
  fetched_at   INTEGER NOT NULL,
  status       TEXT NOT NULL DEFAULT 'new',
  raw          TEXT,
  UNIQUE(source, source_id)
);
CREATE INDEX IF NOT EXISTS idx_items_posted  ON items(posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_cat     ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_urlkey  ON items(url_key);
CREATE INDEX IF NOT EXISTS idx_items_cluster ON items(cluster_id);
CREATE INDEX IF NOT EXISTS idx_items_score   ON items(score DESC);

CREATE TABLE IF NOT EXISTS clusters (
  id          TEXT PRIMARY KEY,
  title       TEXT,
  sources     TEXT NOT NULL DEFAULT '[]',
  item_count  INTEGER NOT NULL DEFAULT 0,
  heat        REAL NOT NULL DEFAULT 0,
  first_seen  INTEGER,
  last_seen   INTEGER
);

CREATE TABLE IF NOT EXISTS runs (
  id          TEXT PRIMARY KEY,
  started_at  INTEGER NOT NULL,
  finished_at INTEGER,
  source      TEXT,
  fetched     INTEGER NOT NULL DEFAULT 0,
  inserted    INTEGER NOT NULL DEFAULT 0,
  duplicates  INTEGER NOT NULL DEFAULT 0,
  errors      TEXT,
  status      TEXT NOT NULL DEFAULT 'running'
);

CREATE TABLE IF NOT EXISTS source_state (
  source               TEXT PRIMARY KEY,
  last_run_at          INTEGER,
  last_ok_at           INTEGER,
  last_error           TEXT,
  consecutive_failures INTEGER NOT NULL DEFAULT 0,
  total_items          INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS alerts (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  severity   TEXT NOT NULL,
  source     TEXT,
  item_id    TEXT,
  message    TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  acked_at   INTEGER
);
CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at DESC);
`;
var DAY = 864e5;
function sha1(text) {
  return createHash("sha1").update(text).digest("hex");
}
var TRACKING_PARAMS = /^(utm_|ref|ref_src|ref_url|source|fbclid|gclid|igshid|si|s|t)$/i;
function normalizeUrl(input) {
  const raw = String(input ?? "").trim();
  if (!raw) return "";
  let url;
  try {
    url = new URL(raw);
  } catch {
    return raw.toLowerCase().replace(/[?#].*$/, "").replace(/\/+$/, "");
  }
  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  const keep = new URLSearchParams();
  for (const [k, v] of url.searchParams) {
    if (!TRACKING_PARAMS.test(k)) keep.append(k, v);
  }
  url.search = keep.toString();
  url.hash = "";
  let out = url.toString();
  out = out.replace(/\/+$/, "");
  return out;
}
var STOPWORDS = /* @__PURE__ */ new Set([
  "the",
  "a",
  "an",
  "of",
  "to",
  "in",
  "on",
  "for",
  "and",
  "or",
  "is",
  "are",
  "was",
  "were",
  "with",
  "this",
  "that",
  "it",
  "as",
  "at",
  "by",
  "from",
  "be",
  "has",
  "have",
  "will",
  "can",
  "new",
  "how",
  "what",
  "why",
  "you",
  "your",
  "my",
  "we",
  "our",
  "i",
  "me",
  "\u7684",
  "\u4E86",
  "\u662F",
  "\u5728",
  "\u6211",
  "\u6709",
  "\u548C",
  "\u5C31",
  "\u4E0D",
  "\u4EBA",
  "\u90FD",
  "\u4E00",
  "\u4E00\u4E2A",
  "\u4E0A",
  "\u4E5F",
  "\u5F88",
  "\u5230",
  "\u8BF4",
  "\u8981",
  "\u53BB",
  "\u4F60",
  "\u4F1A",
  "\u7740",
  "\u6CA1\u6709",
  "\u770B",
  "\u597D",
  "\u81EA\u5DF1",
  "\u8FD9",
  "\u90A3"
]);
function tokenizeTitle(title) {
  const text = String(title ?? "").toLowerCase().replace(/https?:\/\/\S+/g, " ").replace(/[#*_`>\[\]()（）【】「」『』《》"'“”‘’·、，,。.!！?？:：;；|/\\+=~^$%&@-]/g, " ");
  const tokens = [];
  const latin = text.match(/[a-z0-9][a-z0-9.+-]{1,}/g) ?? [];
  for (const word of latin) {
    if (word.length < 2 || STOPWORDS.has(word)) continue;
    tokens.push(word);
  }
  const cjk = text.match(/[\u4e00-\u9fff]+/g) ?? [];
  for (const run of cjk) {
    if (run.length === 1) {
      if (!STOPWORDS.has(run)) tokens.push(run);
      continue;
    }
    for (let i = 0; i < run.length - 1; i += 1) {
      const bigram = run.slice(i, i + 2);
      if (STOPWORDS.has(bigram)) continue;
      tokens.push(bigram);
    }
  }
  return tokens;
}
function simhash64(tokens) {
  if (!tokens.length) return "0".repeat(16);
  const vec = new Array(64).fill(0);
  const seen = /* @__PURE__ */ new Set();
  for (const token of tokens) {
    const key = sha1(token).slice(0, 16);
    if (seen.has(key)) continue;
    seen.add(key);
    for (let bit = 0; bit < 64; bit += 1) {
      const hexDigit = parseInt(key[bit >> 2], 16);
      const on = (hexDigit >> 3 - (bit & 3) & 1) === 1;
      vec[bit] += on ? 1 : -1;
    }
  }
  let out = "";
  for (let nibble = 0; nibble < 16; nibble += 1) {
    let value = 0;
    for (let bit = 0; bit < 4; bit += 1) {
      value = value << 1 | (vec[nibble * 4 + bit] > 0 ? 1 : 0);
    }
    out += value.toString(16);
  }
  return out;
}
function hexToBits(hex) {
  const out = [];
  for (const ch of hex) {
    const v = parseInt(ch, 16);
    for (let bit = 3; bit >= 0; bit -= 1) out.push(v >> bit & 1);
  }
  return out;
}
var ANCHOR_STOP = /* @__PURE__ */ new Set([
  "the",
  "and",
  "for",
  "with",
  "free",
  "new",
  "api",
  "app",
  "use",
  "how",
  "not",
  "you",
  "all",
  "can",
  "get",
  "via",
  "out",
  "now",
  "one",
  "two",
  "day",
  "week",
  "time",
  "tool",
  "tools",
  "good",
  "best",
  "top",
  "more",
  "than",
  "this",
  "that",
  "from",
  "about"
]);
function anchorsOf(tokens) {
  return tokens.filter((token) => /^[a-z][a-z0-9.+-]{2,}$/.test(token) && !ANCHOR_STOP.has(token));
}
function sharedAnchors(a, b) {
  const setB = new Set(b);
  const out = [];
  for (const token of new Set(a)) if (setB.has(token)) out.push(token);
  return out;
}
function hamming(a, b) {
  if (!a || !b || a.length !== b.length) return 64;
  const ba = hexToBits(a);
  const bb = hexToBits(b);
  let diff = 0;
  for (let i = 0; i < ba.length; i += 1) if (ba[i] !== bb[i]) diff += 1;
  return diff;
}
var RULES = [
  {
    key: "freebie",
    weight: 100,
    patterns: [
      /免费/,
      /白嫖/,
      /白给/,
      /\bfree\b/i,
      /\bcredits?\b/i,
      /额度/,
      /试用/,
      /\btrial\b/i,
      /优惠/,
      /折扣/,
      /兑换/,
      /兑换码/,
      /邀请码/,
      /限免/,
      /0\s*元/,
      /送\s*\d/,
      /赠/,
      /羊毛/,
      /\bcoupon\b/i,
      /promo/i,
      /\$\d+\s*(free|off)/i,
      /限时/,
      /白piao/i,
      /抽奖/,
      /抽个/,
      /名额/,
      /中奖/,
      /开奖/,
      /领取/,
      /福利/,
      /白送/,
      /免费送/
    ]
  },
  {
    key: "model",
    weight: 70,
    patterns: [
      /\bmodels?\b/i,
      /模型/,
      /\bgpt-?\d/i,
      /\bclaude\b/i,
      /\bgemini\b/i,
      /\bllama\b/i,
      /\bqwen\b/i,
      /\bdeepseek\b/i,
      /\bkimi\b/i,
      /\bglm\b/i,
      /\bminimax\b/i,
      /权重/,
      /checkpoint/i,
      /benchmark/i,
      /\bsota\b/i,
      /参数\s*\d/,
      /\brelease[ds]?\b/i,
      /发布/,
      /上线/,
      /\bv\d+(\.\d+)?\b/i
    ]
  },
  {
    key: "oss",
    weight: 55,
    patterns: [/开源/, /\bopen[- ]?source\b/i, /github\.com/i, /\brepo\b/i, /\bstar\b/i, /\bMIT\b/, /Apache-2/i, /自托管/, /self[- ]?host/i]
  },
  {
    key: "tool",
    weight: 50,
    patterns: [/工具/, /\btool\b/i, /插件/, /\bcli\b/i, /客户端/, /\bapp\b/i, /桌面/, /\bdesktop\b/i, /\bextension\b/i, /脚本/, /\bbot\b/i, /\bagent\b/i, /工作流/, /workflow/i, /\bcodex\b/i, /\bcursor\b/i]
  },
  {
    key: "paper",
    weight: 45,
    patterns: [/论文/, /\bpaper\b/i, /arxiv/i, /\bpreprint\b/i, /\bresearch\s+paper\b/i, /\bstudy\s+(finds|shows)\b/i, /\b调研报告\b/]
  },
  {
    key: "tutorial",
    weight: 35,
    patterns: [/教程/, /指南/, /踩坑/, /实践/, /入门/, /\bhow\s*to\b/i, /tutorial/i, /\bguide\b/i, /从零/, /手把手/]
  },
  {
    key: "hotspot",
    weight: 40,
    patterns: [/融资/, /收购/, /裁员/, /争议/, /封号/, /封禁/, /政策/, /监管/, /诉讼/, /regulation/i, /lawsuit/i, /acquire/i, /funding/i, /layoff/i]
  },
  {
    key: "discussion",
    weight: 30,
    patterns: [/求助/, /请问/, /怎么/, /为什么/, /讨论/, /大家/, /有没有/, /遇到过/, /是不是/, /吗[？?]?$/, /？$/, /\?$/, /\bask\b/i, /\bdiscuss/i, /\bquestion\b/i]
  }
];
function classify(title, summary = "") {
  const text = `${title} ${summary}`.slice(0, 600);
  let best = { key: "other", weight: 0, hits: 0 };
  for (const rule of RULES) {
    let hits = 0;
    for (const pattern of rule.patterns) if (pattern.test(text)) hits += 1;
    if (!hits) continue;
    const weight = rule.weight + hits * 6;
    if (weight > best.weight) best = { key: rule.key, weight, hits };
  }
  return best.key;
}
var CATEGORY_BOOST = { freebie: 2.6, model: 1.1, oss: 0.9, tool: 0.9, paper: 0.5, tutorial: 0.3, hotspot: 0.6, discussion: 0, other: 0 };
function engagementRaw(source, engagement = {}) {
  const num2 = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
  const log = (v) => Math.log1p(Math.max(0, num2(v)));
  if (source === "x") {
    return log(engagement.likes) * 1 + log(engagement.replies) * 1.5 + log(engagement.reposts) * 1.2 + log(engagement.views) * 0.25;
  }
  if (source === "reddit") {
    return log(engagement.upvotes) * 1 + log(engagement.comments) * 1.6;
  }
  if (source === "linuxdo") {
    return log(engagement.replies) * 1.6 + log(engagement.views) * 0.3 + log(engagement.likes) * 0.8;
  }
  if (source === "aipromonow") {
    return log(engagement.likes) * 1 + log(engagement.validVotes) * 1.8 + log(engagement.invalidVotes) * 0.4;
  }
  return log(engagement.score);
}
function computeScore({ source, engagement, category, postedAt, now = Date.now(), clusterSources = 1 }) {
  const raw = engagementRaw(source, engagement);
  const ageHours = postedAt ? Math.max(0, (now - postedAt) / 36e5) : 0;
  const decay = Math.exp(-ageHours / 48);
  const boost = CATEGORY_BOOST[category] ?? 0;
  const cross = Math.max(0, clusterSources - 1) * 1.6;
  const combined = raw * decay + boost + cross;
  return Math.round(1e3 * (1 - Math.exp(-combined / 6))) / 10;
}
function openDb(dataDir) {
  mkdirSync2(dataDir, { recursive: true });
  const db2 = new DatabaseSync(join3(dataDir, "intel.db"));
  db2.exec(SCHEMA);
  for (const ddl of [
    "ALTER TABLE items ADD COLUMN tokens TEXT",
    "ALTER TABLE items ADD COLUMN heat REAL",
    // 热度（互动 × 时效 × 分类 × 跨源），入库时定格
    "ALTER TABLE items ADD COLUMN obtain TEXT",
    // 获取方式，仅 freebie 有值
    "ALTER TABLE items ADD COLUMN ai_keep INTEGER",
    // 二审：1 保留 / 0 判否 / NULL 未审
    "ALTER TABLE items ADD COLUMN ai_quality INTEGER",
    // 二审：1–5 星
    "ALTER TABLE items ADD COLUMN ai_reason TEXT",
    "ALTER TABLE items ADD COLUMN reviewed_at INTEGER",
    "ALTER TABLE items ADD COLUMN score_notes TEXT",
    // 分数构成说明（JSON 数组）
    "ALTER TABLE items ADD COLUMN expires_at INTEGER"
    // 活动/优惠截止时间（aipromonow 专用，其余源为 NULL）
  ]) {
    try {
      db2.exec(ddl);
    } catch {
    }
  }
  db2.exec("UPDATE items SET heat = score WHERE heat IS NULL");
  db2.exec("CREATE INDEX IF NOT EXISTS idx_items_reviewed ON items(reviewed_at)");
  db2.exec("CREATE INDEX IF NOT EXISTS idx_items_obtain ON items(obtain)");
  return new Db(db2);
}
var Db = class {
  constructor(db2) {
    this.db = db2;
  }
  close() {
    try {
      this.db.close();
    } catch {
    }
  }
  /* ---------------- 采集批次 ---------------- */
  startRun(source) {
    const id = sha1(`${source}|${Date.now()}|${Math.random()}`).slice(0, 16);
    this.db.prepare("INSERT INTO runs (id, started_at, source, status) VALUES (?, ?, ?, ?)").run(id, Date.now(), source, "running");
    return id;
  }
  finishRun(id, { source, fetched = 0, inserted = 0, duplicates = 0, errors = null, status = "ok" }) {
    this.db.prepare("UPDATE runs SET finished_at=?, fetched=?, inserted=?, duplicates=?, errors=?, status=? WHERE id=?").run(Date.now(), fetched, inserted, duplicates, errors ? JSON.stringify(errors) : null, status, id);
    const ok = status === "ok" || status === "partial";
    const degraded = status === "degraded";
    const state = this.db.prepare("SELECT * FROM source_state WHERE source=?").get(source) ?? { consecutive_failures: 0, total_items: 0 };
    this.db.prepare(`INSERT INTO source_state (source, last_run_at, last_ok_at, last_error, consecutive_failures, total_items)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(source) DO UPDATE SET
        last_run_at=excluded.last_run_at,
        last_ok_at=COALESCE(excluded.last_ok_at, source_state.last_ok_at),
        last_error=excluded.last_error,
        consecutive_failures=excluded.consecutive_failures,
        total_items=excluded.total_items`).run(
      source,
      Date.now(),
      ok ? Date.now() : null,
      errors ? String(JSON.stringify(errors)).slice(0, 500) : null,
      ok ? 0 : degraded ? Number(state.consecutive_failures ?? 0) : Number(state.consecutive_failures ?? 0) + 1,
      Number(state.total_items ?? 0) + inserted
    );
    return id;
  }
  /* ---------------- 写入 ---------------- */
  /** 精确重复检查（URL 规范化 + 平台内 id）。 */
  findExact(item) {
    const byUrl = this.db.prepare("SELECT id, cluster_id FROM items WHERE url_key=? LIMIT 1").get(item.url_key);
    if (byUrl) return byUrl;
    return this.db.prepare("SELECT id, cluster_id FROM items WHERE source=? AND source_id=? LIMIT 1").get(item.source, item.source_id);
  }
  /** 近似重复检查：标题指纹或词集重合度足够接近。 */
  findNear({ fingerprint, tokens = [], source = null }, { days = 7, excludeId = null } = {}) {
    if (!fingerprint) return null;
    const since = Date.now() - days * DAY;
    const rows = this.db.prepare("SELECT id, title, fingerprint, tokens, cluster_id, source FROM items WHERE fingerprint IS NOT NULL AND posted_at >= ? ORDER BY posted_at DESC LIMIT 400").all(since);
    const incoming = new Set(tokens);
    const incomingAnchors = anchorsOf(tokens);
    let best = null;
    for (const row of rows) {
      if (excludeId && row.id === excludeId) continue;
      const distance = hamming(fingerprint, row.fingerprint);
      let score = 0;
      let reason = null;
      if (distance <= 6) {
        score = 1;
        reason = "simhash";
      } else if (incoming.size >= 4) {
        const otherTokens = safeJson(row.tokens, []);
        const other = new Set(otherTokens);
        if (other.size >= 4) {
          let inter = 0;
          for (const token of incoming) if (other.has(token)) inter += 1;
          const jaccard = inter / (incoming.size + other.size - inter);
          if (jaccard >= 0.45 && inter >= 5) {
            score = jaccard;
            reason = "jaccard";
          } else if (source && row.source && row.source !== source) {
            const shared = sharedAnchors(incomingAnchors, anchorsOf(otherTokens));
            if (shared.length >= 2) {
              score = 0.4 + Math.min(0.2, shared.length * 0.05);
              reason = "anchors:" + shared.join(",");
            }
          }
        }
      }
      if (score > 0 && (!best || score > best.score)) best = { ...row, score, distance, reason };
    }
    return best;
  }
  insertItem(item) {
    const now = Date.now();
    const id = sha1(`${item.source}|${item.source_id}`).slice(0, 20);
    this.db.prepare(`INSERT INTO items
      (id, source, source_id, url, url_key, title, author, summary, category, tags, score, engagement, fingerprint, tokens, cluster_id, posted_at, fetched_at, status, raw, heat, obtain, score_notes, expires_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
      id,
      item.source,
      item.source_id,
      item.url,
      item.url_key,
      item.title,
      item.author ?? null,
      item.summary ?? null,
      item.category,
      JSON.stringify(item.tags ?? []),
      item.score,
      JSON.stringify(item.engagement ?? {}),
      item.fingerprint ?? null,
      JSON.stringify((item.tokens ?? []).slice(0, 80)),
      item.cluster_id ?? null,
      item.posted_at ?? now,
      now,
      "new",
      item.raw ? JSON.stringify(item.raw).slice(0, 4e3) : null,
      item.heat ?? item.score,
      item.obtain ?? null,
      JSON.stringify(item.score_notes ?? []),
      item.expires_at ?? null
    );
    return id;
  }
  attachToCluster(itemId, clusterId) {
    this.db.prepare("UPDATE items SET cluster_id=? WHERE id=?").run(clusterId, itemId);
  }
  /* ---------------- 聚类 ---------------- */
  ensureCluster({ title, source }) {
    const id = sha1(`cluster|${title}`).slice(0, 16);
    const existing = this.db.prepare("SELECT * FROM clusters WHERE id=?").get(id);
    if (existing) return existing;
    this.db.prepare("INSERT INTO clusters (id, title, sources, item_count, heat, first_seen, last_seen) VALUES (?,?,?,0,0,?,?)").run(id, title.slice(0, 160), JSON.stringify([source]), Date.now(), Date.now());
    return this.db.prepare("SELECT * FROM clusters WHERE id=?").get(id);
  }
  /** 重算某聚类的来源集合、条目数、热度。 */
  refreshCluster(clusterId) {
    if (!clusterId) return null;
    const rows = this.db.prepare("SELECT source, score, posted_at FROM items WHERE cluster_id=?").all(clusterId);
    if (!rows.length) {
      this.db.prepare("DELETE FROM clusters WHERE id=?").run(clusterId);
      return null;
    }
    const sources = [...new Set(rows.map((r) => r.source))];
    const heat = rows.reduce((sum, r) => sum + Number(r.score ?? 0), 0);
    const first = Math.min(...rows.map((r) => Number(r.posted_at ?? Date.now())));
    const last = Math.max(...rows.map((r) => Number(r.posted_at ?? Date.now())));
    this.db.prepare("UPDATE clusters SET sources=?, item_count=?, heat=?, first_seen=?, last_seen=? WHERE id=?").run(JSON.stringify(sources), rows.length, Math.round(heat * 10) / 10, first, last, clusterId);
    return { id: clusterId, sources, itemCount: rows.length, heat };
  }
  clusterInfo(clusterId) {
    if (!clusterId) return null;
    return this.db.prepare("SELECT * FROM clusters WHERE id=?").get(clusterId) ?? null;
  }
  /* ---------------- 查询 ---------------- */
  query({ sinceHours = 72, category = null, source = null, q = null, status = null, limit = 100, minScore = 0, sort = "score", obtain = null, hideRejected = false, hideExpired = true } = {}) {
    const now = Date.now();
    const where = ["posted_at >= ?"];
    const params = [now - sinceHours * 36e5];
    if (category && category !== "all") {
      where.push("category=?");
      params.push(category);
    }
    const obtainList = (Array.isArray(obtain) ? obtain : obtain && obtain !== "all" ? [obtain] : []).filter((m) => OBTAIN_MODES.includes(m));
    if (obtainList.length) {
      where.push(`obtain IN (${obtainList.map(() => "?").join(",")})`);
      params.push(...obtainList);
    }
    if (hideRejected) where.push("(ai_keep IS NULL OR ai_keep = 1)");
    if (source && source !== "all") {
      where.push("source=?");
      params.push(source);
    }
    if (status && status !== "all") {
      where.push("status=?");
      params.push(status);
    }
    if (minScore) {
      where.push("score>=?");
      params.push(minScore);
    }
    if (q) {
      where.push("(title LIKE ? OR summary LIKE ? OR author LIKE ?)");
      const like = `%${q}%`;
      params.push(like, like, like);
    }
    if (hideExpired) {
      where.push("(expires_at IS NULL OR expires_at > ?)");
      params.push(now);
    }
    const order = sort === "recent" ? "posted_at DESC" : sort === "heat" ? "score DESC" : "score DESC, posted_at DESC";
    const rows = this.db.prepare(`SELECT * FROM items WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ?`).all(...params, limit);
    return rows.map((row) => {
      const cluster = this.clusterInfo(row.cluster_id);
      return {
        ...row,
        tags: safeJson(row.tags, []),
        engagement: safeJson(row.engagement, {}),
        score_notes: safeJson(row.score_notes, []),
        cluster: cluster ? { id: cluster.id, sources: safeJson(cluster.sources, []), itemCount: cluster.item_count, heat: cluster.heat } : null
      };
    });
  }
  getItem(id) {
    const row = this.db.prepare("SELECT * FROM items WHERE id=?").get(id);
    if (!row) return null;
    return { ...row, tags: safeJson(row.tags, []), engagement: safeJson(row.engagement, {}), cluster: this.clusterInfo(row.cluster_id) };
  }
  mark(id, status) {
    if (!["new", "read", "saved", "ignored"].includes(status)) throw new Error(`\u975E\u6CD5\u72B6\u6001: ${status}`);
    this.db.prepare("UPDATE items SET status=? WHERE id=?").run(status, id);
    return this.getItem(id);
  }
  /* ---------------- 二审（由 Agent 完成） ---------------- */
  /** 待审队列：按热度从高到低，优先审最可能被看到的条目。 */
  reviewQueue({ limit = 30, sinceHours = 168, includeReviewed = false } = {}) {
    const since = Date.now() - sinceHours * 36e5;
    const where = ["posted_at >= ?"];
    if (!includeReviewed) where.push("reviewed_at IS NULL");
    const rows = this.db.prepare(`SELECT id, source, title, summary, url, category, obtain, heat, score
      FROM items WHERE ${where.join(" AND ")} ORDER BY heat DESC, posted_at DESC LIMIT ?`).all(since, Math.min(100, Math.max(1, Number(limit) || 30)));
    const pending = this.db.prepare("SELECT COUNT(*) AS n FROM items WHERE reviewed_at IS NULL AND posted_at >= ?").get(since).n;
    return {
      pending,
      items: rows.map((r) => ({ ...r, summary: r.summary ? String(r.summary).slice(0, 400) : null }))
    };
  }
  /**
   * 回填二审结论。二审给出的分类优先于规则分类（规则只在没审时兜底）。
   * obtain 只对 freebie 有意义；二审没给就用规则兜底。
   */
  applyReview(verdicts = []) {
    const out = { applied: 0, missing: [], items: [] };
    const get = this.db.prepare("SELECT * FROM items WHERE id=?");
    const update = this.db.prepare(`UPDATE items SET ai_keep=?, ai_quality=?, ai_reason=?, category=?, obtain=?,
      score=?, score_notes=?, reviewed_at=? WHERE id=?`);
    const touched = /* @__PURE__ */ new Set();
    for (const v of Array.isArray(verdicts) ? verdicts : []) {
      const row = v && v.id ? get.get(String(v.id)) : null;
      if (!row) {
        out.missing.push(v?.id ?? null);
        continue;
      }
      const category = CATEGORIES.includes(v.category) ? v.category : row.category;
      const obtain = category === "freebie" ? OBTAIN_MODES.includes(v.obtain) ? v.obtain : row.obtain ?? guessObtain(row.title, row.summary ?? "") : null;
      const keep = v.keep === false || v.keep === 0 || v.keep === "false" ? 0 : 1;
      const q = Number(v.quality);
      const quality = v.quality != null && Number.isFinite(q) ? Math.min(5, Math.max(1, Math.round(q))) : null;
      const result = finalScore({
        heat: row.heat ?? row.score,
        category,
        obtain,
        aiKeep: keep,
        aiQuality: quality,
        title: row.title,
        summary: row.summary ?? ""
      });
      update.run(
        keep,
        quality,
        v.reason ? String(v.reason).slice(0, 300) : null,
        category,
        obtain,
        result.total,
        JSON.stringify(result.notes),
        Date.now(),
        row.id
      );
      if (row.cluster_id) touched.add(row.cluster_id);
      out.applied += 1;
      out.items.push({ id: row.id, title: row.title, category, obtain, keep: Boolean(keep), quality, before: row.score, score: result.total, notes: result.notes });
    }
    for (const clusterId of touched) this.refreshCluster(clusterId);
    return out;
  }
  /**
   * 零成本重整：规则改了以后，按当前规则重算历史条目，不需要重新采集。
   *  - 已二审的条目保留二审给的分类与获取方式，只重算分数；
   *  - 未审条目重跑规则分类与获取方式；
   *  - 热度保持入库时的值（互动量是当时的快照，重算没有意义）。
   */
  rescore({ reclassify = true } = {}) {
    const rows = this.db.prepare("SELECT id, title, summary, category, obtain, heat, score, ai_keep, ai_quality, reviewed_at, cluster_id FROM items").all();
    const update = this.db.prepare("UPDATE items SET category=?, obtain=?, score=?, score_notes=? WHERE id=?");
    const report = { scanned: rows.length, changed: 0, recategorized: 0, examples: [] };
    const touched = /* @__PURE__ */ new Set();
    for (const row of rows) {
      const reviewed = row.reviewed_at != null;
      const category = !reviewed && reclassify ? classify(row.title, row.summary ?? "") : row.category;
      const obtain = category === "freebie" ? reviewed && row.obtain ? row.obtain : guessObtain(row.title, row.summary ?? "") : null;
      const result = finalScore({
        heat: row.heat ?? row.score,
        category,
        obtain,
        aiKeep: row.ai_keep,
        aiQuality: row.ai_quality,
        title: row.title,
        summary: row.summary ?? ""
      });
      if (category === row.category && obtain === row.obtain && result.total === row.score) continue;
      update.run(category, obtain, result.total, JSON.stringify(result.notes), row.id);
      report.changed += 1;
      if (category !== row.category) report.recategorized += 1;
      if (row.cluster_id) touched.add(row.cluster_id);
      if (report.examples.length < 12) {
        report.examples.push({ title: String(row.title).slice(0, 60), category: [row.category, category], obtain: [row.obtain, obtain], score: [row.score, result.total] });
      }
    }
    for (const clusterId of touched) this.refreshCluster(clusterId);
    return report;
  }
  stats({ sinceHours = 72 } = {}) {
    const since = Date.now() - sinceHours * 36e5;
    const total = this.db.prepare("SELECT COUNT(*) AS n FROM items WHERE posted_at>=?").get(since).n;
    const byCategory = this.db.prepare("SELECT category, COUNT(*) AS n FROM items WHERE posted_at>=? GROUP BY category ORDER BY n DESC").all(since);
    const bySource = this.db.prepare("SELECT source, COUNT(*) AS n, ROUND(AVG(score),1) AS avg_score FROM items WHERE posted_at>=? GROUP BY source").all(since);
    const timeline = this.db.prepare(`SELECT (posted_at/3600000)*3600000 AS bucket, source, COUNT(*) AS n
      FROM items WHERE posted_at>=? GROUP BY bucket, source ORDER BY bucket ASC`).all(since);
    const clusters = this.db.prepare("SELECT COUNT(*) AS n FROM clusters WHERE last_seen>=?").get(since).n;
    const crossSource = this.db.prepare("SELECT COUNT(*) AS n FROM clusters WHERE last_seen>=? AND item_count>1 AND json_array_length(sources)>1").get(since).n;
    const sources = this.db.prepare("SELECT * FROM source_state").all();
    const runs = this.db.prepare("SELECT * FROM runs ORDER BY started_at DESC LIMIT 20").all();
    const unread = this.db.prepare("SELECT COUNT(*) AS n FROM items WHERE posted_at>=? AND status='new'").get(since).n;
    return { total, unread, clusters, crossSource, byCategory, bySource, timeline, sources, runs, sinceHours };
  }
  /* ---------------- 告警 ---------------- */
  addAlert({ kind, severity, source = null, itemId = null, message }) {
    const id = sha1(`${kind}|${source ?? ""}|${itemId ?? ""}|${message}`).slice(0, 16);
    const existing = this.db.prepare("SELECT id, acked_at FROM alerts WHERE id=?").get(id);
    if (existing) return { id, deduped: true };
    this.db.prepare("INSERT INTO alerts (id, kind, severity, source, item_id, message, created_at) VALUES (?,?,?,?,?,?,?)").run(id, kind, severity, source, itemId, message, Date.now());
    return { id, deduped: false };
  }
  listAlerts({ includeAcked = false, limit = 50 } = {}) {
    const where = includeAcked ? "" : "WHERE acked_at IS NULL";
    return this.db.prepare(`SELECT * FROM alerts ${where} ORDER BY created_at DESC LIMIT ?`).all(limit);
  }
  ackAlert(id) {
    this.db.prepare("UPDATE alerts SET acked_at=? WHERE id=?").run(Date.now(), id);
    return { ok: true };
  }
  /* ---------------- 维护 ---------------- */
  prune({ keepDays = 30 } = {}) {
    const cutoff = Date.now() - keepDays * DAY;
    const before = this.db.prepare("SELECT COUNT(*) AS n FROM items").get().n;
    this.db.prepare("DELETE FROM items WHERE posted_at < ? AND status != ?").run(cutoff, "saved");
    this.db.prepare("DELETE FROM clusters WHERE last_seen < ?").run(cutoff);
    this.db.prepare("DELETE FROM runs WHERE started_at < ?").run(Date.now() - 14 * DAY);
    const after = this.db.prepare("SELECT COUNT(*) AS n FROM items").get().n;
    return { removed: before - after, kept: after, keepDays };
  }
};
function safeJson(value, fallback) {
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// src/server/aipromonow.mjs
var WEB = "https://www.aipromonow.com";
var API = "https://api.aipromonow.com";
var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
var LIVE_STATUS = /* @__PURE__ */ new Set(["live", "verified"]);
var MAX_DEAL_PAGES = 18;
var DAY2 = 864e5;
async function request(url, { apiKey = null, timeoutMs = 2e4 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = {
      "user-agent": UA,
      "accept-language": "zh-CN,zh;q=0.9,en;q=0.6",
      accept: "text/html,application/json;q=0.9,*/*;q=0.8"
    };
    if (apiKey) headers.authorization = `Bearer ${apiKey}`;
    const res = await fetch(url, { headers, signal: controller.signal, redirect: "follow" });
    const text = await res.text();
    if (!res.ok) {
      const error = new Error(`HTTP ${res.status} ${url}`);
      error.status = res.status;
      error.body = text.slice(0, 240);
      throw error;
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}
function pickList(json) {
  if (Array.isArray(json)) return json;
  if (!json || typeof json !== "object") return [];
  for (const key of ["items", "data", "deals", "promos", "results", "list", "providers", "checkins"]) {
    const value = json[key];
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.items)) return value.items;
  }
  return [];
}
function nextStream(html) {
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
  const parts = [];
  let match;
  while (match = re.exec(html)) {
    try {
      parts.push(JSON.parse(match[1]));
    } catch {
    }
  }
  return parts.join("");
}
function extractArray(stream, key) {
  const out = [];
  const needle = `"${key}":`;
  let from = 0;
  for (; ; ) {
    const at = stream.indexOf(needle, from);
    if (at < 0) break;
    let i = at + needle.length;
    while (i < stream.length && /\s/.test(stream[i])) i += 1;
    if (stream[i] !== "[") {
      from = at + 1;
      continue;
    }
    let depth = 0;
    let inStr = false;
    let esc = false;
    let closed = false;
    for (let j = i; j < stream.length; j += 1) {
      const ch = stream[j];
      if (esc) {
        esc = false;
        continue;
      }
      if (ch === "\\") {
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = !inStr;
        continue;
      }
      if (inStr) continue;
      if (ch === "[") depth += 1;
      else if (ch === "]") {
        depth -= 1;
        if (depth === 0) {
          try {
            const arr = JSON.parse(stream.slice(i, j + 1));
            if (Array.isArray(arr)) out.push(...arr);
          } catch {
          }
          from = j + 1;
          closed = true;
          break;
        }
      }
    }
    if (!closed) from = at + 1;
  }
  return out;
}
function extractLd(html) {
  const out = [];
  const re = /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
  let match;
  while (match = re.exec(html)) {
    try {
      const parsed = JSON.parse(match[1]);
      if (Array.isArray(parsed)) out.push(...parsed);
      else out.push(parsed);
    } catch {
    }
  }
  return out;
}
function ldItems(html) {
  const out = [];
  for (const block of extractLd(html)) {
    const lists = [block?.mainEntity, block].filter(Boolean);
    for (const holder of lists) {
      if (String(holder["@type"] ?? "").includes("ItemList") && Array.isArray(holder.itemListElement)) {
        out.push(...holder.itemListElement);
      }
    }
  }
  return out;
}
function slugFromUrl(raw) {
  try {
    const url = new URL(raw);
    const seg = url.pathname.split("/").filter(Boolean);
    return seg.length ? seg[seg.length - 1] : null;
  } catch {
    return null;
  }
}
async function fetchDealCards({ apiKey, page }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/deals?locale=zh&page=${page}`, { apiKey }));
    return pickList(json).map((row) => row.card ?? row);
  }
  const html = await request(`${WEB}/deals?page=${page}`);
  const cards = extractArray(nextStream(html), "initialItems").map((row) => row.card ?? row);
  if (cards.length) return cards;
  return ldItems(html).map((li) => ({ title: li.name, url: li.url, slug: slugFromUrl(li.url ?? "") }));
}
async function fetchCheckinEntries({ apiKey }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/checkins?locale=zh`, { apiKey }));
    return pickList(json).map((row) => row.card ?? row);
  }
  const html = await request(`${WEB}/checkin`);
  return ldItems(html).filter((li) => li?.name && li?.url);
}
async function fetchFreeModelProviders({ apiKey }) {
  if (apiKey) {
    const json = JSON.parse(await request(`${API}/api/mp/free-models?locale=zh`, { apiKey }));
    return pickList(json).map((row) => row.provider ?? row);
  }
  const html = await request(`${WEB}/free-gpt-token-api`);
  return extractArray(nextStream(html), "providers");
}
var num = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
function judgeObtain(card = {}) {
  const eligibility = String(card.eligibility ?? "");
  const text = [card.title, card.offerSummary, card.offerValue, card.benefitDuration, card.applicablePlans].filter(Boolean).join(" ");
  if (/抽奖|抽取|随机送|名额|摇号|开奖|锦鲤|抽\s*\d+\s*(份|个|名|位)/.test(text)) return "lottery";
  if (/试用|体验期|体验卡|首月|免费\s*\d+\s*天|\d+\s*天免费|\btrial\b/i.test(text)) return "trial";
  if (/邀请|实名|认证|绑定|绑卡|首单|下单|充值|注册|登录|学生|教师|申请|提交|上传/.test(eligibility)) return "conditional";
  const freeHint = /免费|白嫖|白送|赠送|送\s*\d|\bfree\b/i.test(text);
  const paidHint = /折扣|折|立减|半价|优惠码|降价|\boff\b|\d+\s*%\s*off/i.test(text);
  if (paidHint && !freeHint) return "paid";
  return "free";
}
function resolveExpiry(card = {}) {
  for (const value of [card.claimDeadline, card.closesAt, card.expiresAt, card.tokenExpiresAt]) {
    const raw = String(value ?? "").trim();
    if (!raw) continue;
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
    const parsed = Date.parse(dateOnly ? `${raw}T23:59:59+08:00` : raw);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}
function toDealItem(card = {}) {
  const slug = card.slug || (card.url ? slugFromUrl(card.url) : null);
  const title = String(card.title ?? "").trim();
  if (!title) return null;
  const url = slug ? `${WEB}/promos/${slug}` : String(card.url ?? "").trim();
  if (!url) return null;
  const parts = [];
  if (card.offerSummary) parts.push(String(card.offerSummary));
  if (card.eligibility) parts.push(`\u8D44\u683C\uFF1A${String(card.eligibility)}`);
  if (card.benefitDuration) parts.push(`\u6709\u6548\u671F\uFF1A${String(card.benefitDuration)}`);
  if (card.code) parts.push(`\u4F18\u60E0\u7801\uFF1A${String(card.code)}`);
  const tags = Array.isArray(card.tags) ? card.tags.map(String).slice(0, 10) : [];
  if (card.isFlash && !tags.includes("\u9650\u65F6")) tags.push("\u9650\u65F6");
  return {
    source_id: String(card.id ?? slug ?? url),
    url,
    title,
    summary: parts.join("\uFF1B").slice(0, 500) || null,
    category: "freebie",
    obtain: judgeObtain(card),
    tags,
    posted_at: card.updatedAt ?? card.createdAt ?? card.confirmedAt ?? card.startsAt ?? null,
    expires_at: resolveExpiry(card),
    engagement: {
      likes: num(card.likes),
      validVotes: num(card.validVotes),
      invalidVotes: num(card.invalidVotes)
    },
    raw: {
      kind: "deal",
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
      createdAt: card.createdAt || null
    }
  };
}
function toCheckinItem(entry = {}) {
  const title = String(entry.name ?? entry.title ?? "").trim();
  const url = String(entry.url ?? entry.claimUrl ?? "").trim();
  if (!title || !url) return null;
  const slug = entry.slug || slugFromUrl(url) || title;
  const monthly = /每月|monthly/i.test(title);
  const loginOnly = /登录|login/i.test(title) && !/签到|check-?in/i.test(title);
  return {
    source_id: `checkin:${slug}`,
    url,
    title,
    summary: entry.description ? String(entry.description).slice(0, 400) : null,
    category: "freebie",
    obtain: loginOnly ? "conditional" : "free",
    tags: ["\u7B7E\u5230", monthly ? "\u6BCF\u6708" : "\u6BCF\u65E5"],
    posted_at: entry.updatedAt ?? entry.createdAt ?? null,
    expires_at: resolveExpiry(entry),
    engagement: {},
    raw: { kind: "checkin", slug, frequency: monthly ? "monthly" : "daily" }
  };
}
function toFreeModelItem(provider = {}) {
  const title = String(provider.name ?? "").trim();
  if (!title) return null;
  const id = String(provider.id ?? title);
  const available = /available|ok|live|normal/i.test(String(provider.status ?? ""));
  const models = Array.isArray(provider.models) ? provider.models.map(String) : [];
  return {
    source_id: `freeapi:${id}`,
    url: `${WEB}/free-gpt-token-api?provider=${encodeURIComponent(id)}`,
    title,
    summary: [provider.description, provider.modelCount ? `${provider.modelCount} \u4E2A\u6A21\u578B` : null].filter(Boolean).join(" \xB7 ").slice(0, 400) || null,
    category: "freebie",
    obtain: available ? "free" : "conditional",
    tags: ["\u514D\u8D39API", ...models.slice(0, 4)],
    posted_at: provider.updatedAt ?? provider.createdAt ?? null,
    expires_at: resolveExpiry(provider),
    engagement: {},
    // 白名单：provider.token 是公开中转站密钥，绝不可落库
    raw: {
      kind: "free-model",
      baseUrl: provider.baseUrl ?? null,
      status: provider.status ?? null,
      statusMessage: provider.statusMessage ?? null,
      modelCount: provider.modelCount ?? null,
      models: models.slice(0, 20),
      latencyMs: provider.latencyMs ?? null,
      lastAvailableAt: provider.lastAvailableAt ?? null,
      unavailableSince: provider.unavailableSince ?? null
    }
  };
}
async function collectAipromonow({ kinds = ["deals"], pages = 3, sinceDays = null, apiKey = null } = {}) {
  const wanted = new Set((Array.isArray(kinds) ? kinds : [kinds]).map(String));
  const channel = apiKey ? "api" : "html";
  const result = {
    channel,
    kinds: [...wanted],
    items: [],
    stats: { fetched: 0, kept: 0, skipped: { status: 0, expired: 0, old: 0, invalid: 0, duplicate: 0 } },
    errors: []
  };
  const sinceMs = sinceDays && Number(sinceDays) > 0 ? Number(sinceDays) * DAY2 : null;
  const now = Date.now();
  const seen = /* @__PURE__ */ new Set();
  const push = (item) => {
    if (!item) {
      result.stats.skipped.invalid += 1;
      return;
    }
    if (seen.has(item.source_id)) {
      result.stats.skipped.duplicate += 1;
      return;
    }
    seen.add(item.source_id);
    if (item.expires_at && item.expires_at < now) {
      result.stats.skipped.expired += 1;
      return;
    }
    if (sinceMs && item.posted_at) {
      const at = typeof item.posted_at === "number" ? item.posted_at : Date.parse(String(item.posted_at));
      if (Number.isFinite(at) && now - at > sinceMs) {
        result.stats.skipped.old += 1;
        return;
      }
    }
    result.items.push(item);
    result.stats.kept += 1;
  };
  if (wanted.has("deals")) {
    const maxPage = Math.max(1, Math.min(MAX_DEAL_PAGES, Number(pages) || 3));
    for (let page = 1; page <= maxPage; page += 1) {
      let cards;
      try {
        cards = await fetchDealCards({ apiKey, page });
      } catch (error) {
        result.errors.push({ kind: "deals", page, reason: String(error?.message ?? error) });
        break;
      }
      if (!cards.length) break;
      result.stats.fetched += cards.length;
      for (const card of cards) {
        const status = String(card?.status ?? "").toLowerCase();
        if (status && !LIVE_STATUS.has(status)) {
          result.stats.skipped.status += 1;
          continue;
        }
        push(toDealItem(card));
      }
      if (sinceMs) {
        const stamps = cards.map((c) => Date.parse(String(c.updatedAt ?? c.createdAt ?? ""))).filter((t) => Number.isFinite(t));
        if (stamps.length && now - Math.min(...stamps) > sinceMs) break;
      }
    }
  }
  if (wanted.has("checkins")) {
    try {
      const entries = await fetchCheckinEntries({ apiKey });
      result.stats.fetched += entries.length;
      for (const entry of entries) push(toCheckinItem(entry));
    } catch (error) {
      result.errors.push({ kind: "checkins", reason: String(error?.message ?? error) });
    }
  }
  if (wanted.has("free-models") || wanted.has("freeModels")) {
    try {
      const providers = await fetchFreeModelProviders({ apiKey });
      result.stats.fetched += providers.length;
      for (const provider of providers) push(toFreeModelItem(provider));
    } catch (error) {
      result.errors.push({ kind: "free-models", reason: String(error?.message ?? error) });
    }
  }
  return result;
}

// src/server/sources.mjs
var SOURCES = {
  x: {
    key: "x",
    label: "X",
    color: "#1d9bf0",
    how: "browser",
    loginRequired: true,
    hint: "\u5185\u7F6E\u6D4F\u89C8\u5668\u6253\u5F00 x.com\uFF0C\u7528\u641C\u7D22\u9875\u8BFB\u8BDD\u9898\uFF0C\u6216\u8BFB\u8D26\u53F7\u65F6\u95F4\u7EBF",
    targets: [
      { kind: "search", q: "AI tool lang:en min_faves:200", note: "\u82F1\u6587\u9AD8\u4E92\u52A8 AI \u5DE5\u5177" },
      { kind: "search", q: '\u514D\u8D39 OR \u767D\u5AD6 OR "free credits" AI', note: "\u4E2D\u6587\u514D\u8D39\u798F\u5229" },
      { kind: "search", q: "Claude Code OR Codex OR Cursor", note: "AI \u7F16\u7A0B\u5DE5\u5177\u70ED\u70B9" },
      { kind: "search", q: "LLM model release", note: "\u6A21\u578B\u53D1\u5E03" }
    ]
  },
  reddit: {
    key: "reddit",
    label: "Reddit",
    color: "#ff4500",
    how: "browser",
    loginRequired: true,
    hint: "\u5148\u5728\u9762\u677F\u300C\u6E90\u8FDE\u63A5\u300D\u91CC\u767B\u5F55 Reddit\uFF0C\u4E4B\u540E\u7528 /r/<sub>/hot.json \u8BFB",
    subreddits: [
      "LocalLLaMA",
      "OpenAI",
      "ClaudeAI",
      "ChatGPT",
      "singularity",
      "MachineLearning",
      "artificial",
      "DeepSeek",
      "AI_Agents",
      "LLMDevs"
    ]
  },
  linuxdo: {
    key: "linuxdo",
    label: "LINUX DO",
    color: "#f0a020",
    how: "browser",
    loginRequired: false,
    hint: "\u5185\u7F6E\u6D4F\u89C8\u5668\u6253\u5F00 linux.do/latest.json \u4E0E top.json\uFF0C\u65E0\u9700\u767B\u5F55",
    endpoints: [
      { path: "/latest.json?page=1", note: "\u6700\u65B0" },
      { path: "/top.json?period=daily", note: "\u65E5\u699C" },
      { path: "/top.json?period=weekly", note: "\u5468\u699C" }
    ],
    categories: {
      4: "\u5F00\u53D1\u8C03\u4F18",
      34: "\u798F\u5229\u7F8A\u6BDB",
      36: "\u641E\u4E03\u637B\u4E09",
      11: "\u95F2\u804A"
    }
  },
  aipromonow: {
    key: "aipromonow",
    label: "AI \u4F18\u60E0\u96F7\u8FBE",
    color: "#10b981",
    how: "http",
    loginRequired: false,
    hint: "\u670D\u52A1\u7AEF\u76F4\u8FDE aipromonow.com\uFF08\u65E0\u9700\u6D4F\u89C8\u5668\uFF09\u3002\u914D\u7F6E AIPROMONOW_API_KEY \u8D70\u5B98\u65B9\u63A5\u53E3\uFF0C\u5426\u5219\u89E3\u6790\u7F51\u9875\u6570\u636E",
    // 这个源由插件进程自己抓（intel_collect_aipromonow），不需要 Agent 用浏览器逐页读
    collectTool: "intel_collect_aipromonow",
    lines: [
      { kind: "deals", path: "/deals?page=1..18", note: "\u4F18\u60E0\u4E0E\u514D\u8D39\u989D\u5EA6\uFF0C24 \u6761/\u9875\uFF0C\u6309\u66F4\u65B0\u65F6\u95F4\u5012\u5E8F" },
      { kind: "checkins", path: "/checkin", note: "\u7B7E\u5230\u9886 Token\uFF0C\u7EA6 16 \u6761" },
      { kind: "free-models", path: "/free-gpt-token-api", note: "\u514D\u8D39 API \u4E2D\u8F6C\u7AD9\u76EE\u5F55" }
    ],
    api: {
      base: "https://api.aipromonow.com",
      keyEnv: "AIPROMONOW_API_KEY",
      endpoints: ["/api/deals?locale=zh&page=N", "/api/checkins?locale=zh", "/api/mp/free-models?locale=zh"],
      quota: "\u6BCF\u8D26\u53F7\u6BCF\u5929 1000 \u6B21\uFF0C00:00 UTC \u91CD\u7F6E"
    },
    // 只有这两个状态算「仍在架」；failed 是已失效/已结束，采集时丢弃
    liveStatus: ["live", "verified"]
  }
};
var SOURCE_KEYS = Object.keys(SOURCES);
function sourceMeta(key) {
  return SOURCES[key] ?? { key, label: key, color: "#888", how: "unknown", loginRequired: false };
}
function sourceChecklist() {
  return SOURCE_KEYS.map((key) => {
    const meta = SOURCES[key];
    return {
      key,
      label: meta.label,
      color: meta.color,
      loginRequired: meta.loginRequired,
      hint: meta.hint
    };
  });
}

// src/server/pipeline.mjs
var HOUR = 36e5;
function deriveSourceId(source, url) {
  const raw = String(url ?? "");
  try {
    const u = new URL(raw);
    if (source === "reddit") {
      const m = u.pathname.match(/\/comments\/([a-z0-9]+)/i);
      if (m) return m[1];
      const seg = u.pathname.split("/").filter(Boolean).pop();
      if (seg) return seg;
    }
    if (source === "linuxdo") {
      const m = u.pathname.match(/\/t\/(?:[^/]+\/)?(\d+)/);
      if (m) return m[1];
    }
    if (source === "x") {
      const m = u.pathname.match(/\/status\/(\d+)/);
      if (m) return m[1];
    }
    if (source === "aipromonow") {
      const m = u.pathname.match(/\/(?:promos|checkin)\/([^/]+)/);
      if (m) return m[1];
      const provider = u.searchParams.get("provider");
      if (provider) return `freeapi:${provider}`;
    }
  } catch {
  }
  return `url:${normalizeUrl(raw)}`;
}
function normalizeEngagement(source, engagement = {}) {
  const pick = (...keys) => {
    for (const key of keys) {
      const value = engagement[key];
      if (Number.isFinite(Number(value))) return Number(value);
    }
    return 0;
  };
  if (source === "x") {
    return {
      likes: pick("likes", "favorites", "like_count"),
      replies: pick("replies", "reply_count"),
      reposts: pick("reposts", "retweets", "retweet_count"),
      views: pick("views", "view_count", "impressions")
    };
  }
  if (source === "reddit") {
    return {
      upvotes: pick("upvotes", "score", "ups"),
      comments: pick("comments", "num_comments"),
      ratio: pick("upvote_ratio")
    };
  }
  if (source === "linuxdo") {
    return {
      replies: pick("replies", "posts_count"),
      views: pick("views", "views_count"),
      likes: pick("likes", "like_count")
    };
  }
  if (source === "aipromonow") {
    return {
      likes: pick("likes"),
      validVotes: pick("validVotes", "valid_votes"),
      invalidVotes: pick("invalidVotes", "invalid_votes")
    };
  }
  return { score: pick("score") };
}
function normalizePostedAt(value) {
  if (value == null) return Date.now();
  if (typeof value === "number") return value < 1e12 ? Math.round(value * 1e3) : Math.round(value);
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : Date.now();
}
function ingestBatch(db2, { source, items = [], runId = null, fetchStatus = "ok", fetchError = null }) {
  const meta = sourceMeta(source);
  const report = { source, fetched: items.length, inserted: 0, duplicates: 0, merged: 0, items: [], errors: [], fetchStatus };
  const now = Date.now();
  for (const input of items) {
    try {
      const url = String(input.url ?? "").trim();
      const title = String(input.title ?? "").trim();
      if (!title) {
        report.errors.push({ reason: "empty_title", url });
        continue;
      }
      if (!url) {
        report.errors.push({ reason: "empty_url", title: title.slice(0, 60) });
        continue;
      }
      const urlKey = normalizeUrl(url);
      const sourceId = String(input.source_id ?? input.sourceId ?? deriveSourceId(source, url));
      const tokens = tokenizeTitle(title);
      const fingerprint = simhash64(tokens);
      const postedAt = normalizePostedAt(input.posted_at ?? input.postedAt ?? input.created_at);
      const engagement = normalizeEngagement(source, input.engagement ?? input.metrics ?? input);
      const candidate = { source, source_id: sourceId, url, url_key: urlKey, fingerprint };
      const exact = db2.findExact(candidate);
      if (exact) {
        report.duplicates += 1;
        continue;
      }
      const near = db2.findNear({ fingerprint, tokens, source }, { days: 7 });
      let clusterId = null;
      if (near) {
        clusterId = near.cluster_id;
        if (!clusterId) {
          const cluster = db2.ensureCluster({ title: near.title, source: near.source });
          clusterId = cluster.id;
          db2.attachToCluster(near.id, clusterId);
        }
        report.merged += 1;
      } else {
        const cluster = db2.ensureCluster({ title, source });
        clusterId = cluster.id;
      }
      const clusterBefore = db2.clusterInfo(clusterId);
      const clusterSources = clusterBefore ? Math.max(1, safe(jsonParse, clusterBefore.sources, []).length) : 1;
      const category = input.category && input.category !== "other" ? String(input.category) : classify(title, input.summary ?? "");
      const heat = computeScore({
        source,
        engagement,
        category,
        postedAt,
        now,
        clusterSources
      });
      const obtain = category === "freebie" ? OBTAIN_MODES.includes(input.obtain) ? input.obtain : guessObtain(title, input.summary ?? "") : null;
      const judged = finalScore({ heat, category, obtain, title, summary: input.summary ?? "" });
      const score = judged.total;
      const id = db2.insertItem({
        source,
        source_id: sourceId,
        url,
        url_key: urlKey,
        title,
        author: input.author ?? input.user ?? null,
        summary: input.summary ?? input.text ?? null,
        category,
        tags: Array.isArray(input.tags) ? input.tags.slice(0, 12) : [],
        score,
        heat,
        obtain,
        score_notes: judged.notes,
        engagement,
        fingerprint,
        tokens: tokens.slice(0, 80),
        cluster_id: clusterId,
        posted_at: postedAt,
        expires_at: Number.isFinite(Number(input.expires_at ?? input.expiresAt)) ? Number(input.expires_at ?? input.expiresAt) : null,
        raw: input.raw ?? null
      });
      db2.refreshCluster(clusterId);
      report.inserted += 1;
      report.items.push({ id, title, category, obtain, heat, score, clusterId, notes: judged.notes });
    } catch (error) {
      report.errors.push({ reason: String(error?.message ?? error), title: String(input?.title ?? "").slice(0, 60) });
    }
  }
  if (runId) {
    let status;
    if (fetchStatus === "rate_limited") status = "degraded";
    else if (fetchStatus === "failed" && !report.inserted) status = "failed";
    else if (report.errors.length && !report.inserted) status = "failed";
    else if (report.errors.length || fetchStatus === "failed") status = "partial";
    else status = "ok";
    const errors = [...report.errors];
    if (fetchError) errors.unshift({ reason: `${fetchStatus}: ${String(fetchError).slice(0, 200)}` });
    db2.finishRun(runId, {
      source,
      fetched: report.fetched,
      inserted: report.inserted,
      duplicates: report.duplicates + report.merged,
      errors: errors.length ? errors : null,
      status
    });
    report.runStatus = status;
  }
  return report;
}
function jsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return [];
  }
}
function safe(fn, value, fallback) {
  try {
    const out = fn(value);
    return Array.isArray(out) ? out : fallback;
  } catch {
    return fallback;
  }
}
function evaluateAlerts(db2, { staleHours = 18, freebieScore = 55, surgeSources = 3 } = {}) {
  const createdAt = [];
  const push = (alert) => {
    const result = db2.addAlert(alert);
    if (!result.deduped) createdAt.push({ id: result.id, ...alert });
  };
  for (const state of db2.db.prepare("SELECT * FROM source_state").all()) {
    if (Number(state.consecutive_failures) >= 3) {
      push({
        kind: "source_failed",
        severity: "critical",
        source: state.source,
        message: `${sourceMeta(state.source).label} \u8FDE\u7EED ${state.consecutive_failures} \u6B21\u91C7\u96C6\u5931\u8D25\uFF1A${String(state.last_error ?? "").slice(0, 160)}`
      });
    }
  }
  for (const state of db2.db.prepare("SELECT * FROM source_state").all()) {
    const lastOk = Number(state.last_ok_at ?? 0);
    if (lastOk && Date.now() - lastOk > staleHours * HOUR) {
      push({
        kind: "stale_source",
        severity: "warning",
        source: state.source,
        message: `${sourceMeta(state.source).label} \u5DF2 ${Math.round((Date.now() - lastOk) / HOUR)} \u5C0F\u65F6\u6CA1\u6709\u6210\u529F\u91C7\u96C6`
      });
    }
  }
  const clean = CLEAN_OBTAIN.map((m) => `'${m}'`).join(",");
  const freebies = db2.db.prepare(`SELECT id, title, score, source FROM items
    WHERE category='freebie' AND obtain IN (${clean}) AND (ai_keep IS NULL OR ai_keep = 1)
      AND score >= ? AND posted_at >= ? AND status='new'
    ORDER BY score DESC LIMIT 5`).all(freebieScore, Date.now() - 24 * HOUR);
  for (const row of freebies) {
    push({
      kind: "freebie",
      severity: "info",
      source: row.source,
      itemId: row.id,
      message: `\u65B0\u514D\u8D39\u798F\u5229\uFF08${row.score} \u5206\uFF09\uFF1A${String(row.title).slice(0, 80)}`
    });
  }
  const surges = db2.db.prepare(`SELECT id, title, sources, item_count, heat FROM clusters
    WHERE last_seen >= ? AND item_count >= 2`).all(Date.now() - 12 * HOUR);
  for (const cluster of surges) {
    const sources = safe(jsonParse, cluster.sources, []);
    if (sources.length >= surgeSources) {
      push({
        kind: "cross_source_surge",
        severity: "info",
        message: `${sources.length} \u4E2A\u6E90\u540C\u65F6\u8BA8\u8BBA\uFF1A${String(cluster.title).slice(0, 70)}`
      });
    }
  }
  const recentRuns = db2.db.prepare(`SELECT * FROM runs WHERE started_at >= ? ORDER BY started_at DESC`).all(Date.now() - 2 * HOUR);
  const bySource = /* @__PURE__ */ new Map();
  for (const run of recentRuns) {
    if (!bySource.has(run.source)) bySource.set(run.source, []);
    bySource.get(run.source).push(run);
  }
  for (const [source, runs] of bySource) {
    const failed = runs.filter((r) => r.status === "failed");
    if (failed.length >= 2 && failed.length === runs.length) {
      push({
        kind: "zero_yield",
        severity: "warning",
        source,
        message: `${sourceMeta(source).label} \u6700\u8FD1 ${runs.length} \u8F6E\u5168\u90E8\u65E0\u4EA7\u51FA\uFF0C\u53EF\u80FD\u88AB\u62E6\u622A\u6216\u9009\u62E9\u5668\u5931\u6548`
      });
    }
  }
  return createdAt;
}
function clusterMembers(db2, clusterId) {
  return db2.db.prepare("SELECT id, source, title, url, score, posted_at FROM items WHERE cluster_id=? ORDER BY score DESC").all(clusterId);
}

// src/server/index.mjs
var PLUGIN = "ai-intel";
var VERSION = "0.3.0";
var PORT_BASE = Number(process.env.PANEL_PORT_BASE || 41373);
var HERE = fileURLToPath(new URL("./", import.meta.url));
var PLUGIN_ROOT = existsSync3(join4(HERE, "web")) || existsSync3(join4(HERE, "plugin.json")) ? HERE : fileURLToPath(new URL("../../", import.meta.url));
var DATA_DIR = process.env.PLUGIN_DATA_DIR || process.env.AI_INTEL_DATA || join4(PLUGIN_ROOT, ".data");
var APP_DIR = process.env.AI_INTEL_APP_DIR || join4(PLUGIN_ROOT, "web");
var db = openDb(DATA_DIR);
var tools = [
  {
    name: "intel_ingest",
    description: "\u628A Agent \u4ECE X / Reddit / LINUX DO \u91C7\u96C6\u5230\u7684\u6761\u76EE\u6279\u91CF\u5199\u5165\u60C5\u62A5\u5E93\u3002\u670D\u52A1\u7AEF\u7EDF\u4E00\u505A URL \u89C4\u8303\u5316\u3001\u7CBE\u786E\u4E0E\u8FD1\u4F3C\u53BB\u91CD\u3001\u8DE8\u6E90\u805A\u7C7B\u3001\u5206\u7C7B\u4E0E\u8BC4\u5206\u3002\u6BCF\u6761\u81F3\u5C11\u8981\u6709 source\u3001title\u3001url\uFF1B\u5EFA\u8BAE\u540C\u65F6\u7ED9 source_id\uFF08\u5E73\u53F0\u5185 id\uFF09\u3001author\u3001summary\u3001engagement\u3001posted_at\u3002aipromonow \u6E90\u4E0D\u7528\u8FD9\u4E2A\u5DE5\u5177\uFF08\u5B83\u7531 intel_collect_aipromonow \u81EA\u5DF1\u6293\u5E76\u5199\u5165\uFF09\u3002\u91CD\u590D\u6761\u76EE\u4F1A\u88AB\u9759\u9ED8\u8DF3\u8FC7\u5E76\u8BA1\u5165 duplicates\uFF0C\u4E0D\u4F1A\u62A5\u9519\u3002",
    inputSchema: {
      type: "object",
      properties: {
        source: { type: "string", enum: SOURCE_KEYS, description: "\u6765\u6E90\uFF1Ax / reddit / linuxdo\uFF08aipromonow \u8BF7\u7528 intel_collect_aipromonow\uFF09" },
        fetch_status: {
          type: "string",
          enum: ["ok", "rate_limited", "failed"],
          description: "\u672C\u8F6E\u91C7\u96C6\u7ED3\u679C\u3002\u88AB\u9650\u6D41\uFF08HTTP 429 / Too Many Requests\uFF09\u586B rate_limited\uFF1A\u8BB0\u4E3A\u964D\u7EA7\uFF0C\u4E0D\u7D2F\u52A0\u8FDE\u7EED\u5931\u8D25\uFF1B\u88AB\u62E6\u622A\u3001\u767B\u5F55\u5931\u6548\u3001\u89E3\u6790\u5931\u8D25\u586B failed\uFF08items \u53EF\u4E3A\u7A7A\u6570\u7EC4\uFF09\u3002\u9ED8\u8BA4 ok\u3002"
        },
        fetch_error: { type: "string", description: "\u91C7\u96C6\u5931\u8D25\u6216\u964D\u7EA7\u65F6\u7684\u7B80\u77ED\u539F\u56E0\uFF0C\u5982\u300CHTTP 429\u300D\u300CJust a moment \u62E6\u622A\u9875\u300D" },
        items: {
          type: "array",
          description: "\u6761\u76EE\u6570\u7EC4",
          items: {
            type: "object",
            properties: {
              source_id: { type: "string", description: "\u5E73\u53F0\u5185 id\uFF08X \u7684 status id\u3001Reddit \u7684 post id\u3001LINUX DO \u7684 topic id\uFF09" },
              url: { type: "string" },
              title: { type: "string" },
              author: { type: "string" },
              summary: { type: "string" },
              category: { type: "string", enum: CATEGORIES, description: "\u53EF\u9009\uFF1A\u4EBA\u5DE5/\u6A21\u578B\u5224\u5B9A\u5206\u7C7B\uFF0C\u7559\u7A7A\u5219\u7531\u89C4\u5219\u5206\u7C7B" },
              obtain: {
                type: "string",
                enum: OBTAIN_MODES,
                description: "\u53EF\u9009\uFF1A\u9886\u53D6\u65B9\u5F0F\u3002\u7ED9\u4E86\u5C31\u4F18\u5148\u4E8E\u5173\u952E\u8BCD\u515C\u5E95\u5224\u5B9A\uFF08\u4EC5 freebie \u751F\u6548\uFF09"
              },
              expires_at: { description: "\u53EF\u9009\uFF1A\u6D3B\u52A8\u622A\u6B62\u65F6\u95F4\uFF08\u6BEB\u79D2/\u79D2\u65F6\u95F4\u6233\u6216 ISO \u5B57\u7B26\u4E32\uFF09\u3002\u8FC7\u671F\u540E\u9ED8\u8BA4\u67E5\u8BE2\u4E0D\u518D\u8FD4\u56DE\u8BE5\u6761" },
              tags: { type: "array", items: { type: "string" } },
              posted_at: { description: "\u53D1\u5E03\u65F6\u95F4\uFF1A\u6BEB\u79D2/\u79D2\u65F6\u95F4\u6233\u6216 ISO \u5B57\u7B26\u4E32" },
              engagement: {
                type: "object",
                description: "\u4E92\u52A8\u91CF\u3002X: likes/replies/reposts/views\uFF1BReddit: upvotes/comments\uFF1BLINUX DO: replies/views/likes"
              }
            },
            required: ["url", "title"]
          }
        }
      },
      required: ["source", "items"]
    }
  },
  {
    name: "intel_collect_aipromonow",
    description: "\u91C7\u96C6 AI \u4F18\u60E0\u96F7\u8FBE\uFF08aipromonow.com\uFF09\u7684\u4F18\u60E0\u4E0E\u514D\u8D39\u989D\u5EA6\u3001\u7B7E\u5230\u6D3B\u52A8\u3001\u514D\u8D39 API \u4E2D\u8F6C\u7AD9\uFF0C\u5E76\u76F4\u63A5\u5199\u5165\u60C5\u62A5\u5E93\u3002\u670D\u52A1\u7AEF\u81EA\u5DF1\u6293\uFF08\u4E0D\u9700\u8981\u6D4F\u89C8\u5668\uFF09\uFF1A\u914D\u7F6E AIPROMONOW_API_KEY \u65F6\u8D70\u5B98\u65B9 API\uFF081000 \u6B21/\u5929\uFF09\uFF0C\u5426\u5219\u89E3\u6790\u7F51\u9875\u6570\u636E\u3002\u81EA\u52A8\u4E22\u5F03\u5DF2\u5931\u6548\uFF08status \u975E live/verified\uFF09\u548C\u5DF2\u8FC7\u622A\u6B62\u65F6\u95F4\u7684\u6761\u76EE\uFF0C\u5E76\u4FDD\u7559\u9886\u53D6\u8D44\u683C\u3001\u6709\u6548\u671F\u3001\u4F18\u60E0\u7801\u3001\u5B98\u65B9\u9886\u53D6\u94FE\u63A5\u3002\u9002\u5408\u56DE\u7B54\u300C\u6700\u8FD1\u6709\u4EC0\u4E48\u80FD\u767D\u5AD6\u7684 AI \u4F1A\u5458 / \u514D\u8D39\u989D\u5EA6 / \u91CD\u7F6E\u5361\u300D\u3002",
    inputSchema: {
      type: "object",
      properties: {
        kinds: {
          type: "array",
          items: { type: "string", enum: ["deals", "checkins", "free-models"] },
          description: '\u8981\u6293\u7684\u6570\u636E\u7EBF\uFF0C\u9ED8\u8BA4 ["deals"]'
        },
        pages: { type: "number", description: "deals \u6293\u51E0\u9875\uFF081\u201318\uFF0C\u9ED8\u8BA4 3\uFF09\u3002\u5217\u8868\u6309\u66F4\u65B0\u65F6\u95F4\u5012\u5E8F\uFF0C\u524D 3 \u9875\u2248\u6700\u8FD1\u4E00\u5468" },
        sinceDays: { type: "number", description: "\u53EA\u8981\u6700\u8FD1 N \u5929\u66F4\u65B0\u7684\uFF08\u53EF\u9009\uFF09\uFF1B\u7ED9\u5B9A\u65F6\u6574\u9875\u90FD\u8D85\u7A97\u5C31\u63D0\u524D\u505C" },
        apiKey: { type: "string", description: "\u53EF\u9009\uFF1A\u5B98\u65B9 API \u5BC6\u94A5\u3002\u7559\u7A7A\u5219\u8BFB\u73AF\u5883\u53D8\u91CF AIPROMONOW_API_KEY\uFF0C\u4ECD\u4E3A\u7A7A\u5219\u89E3\u6790\u7F51\u9875" },
        dryRun: { type: "boolean", description: "\u53EA\u91C7\u96C6\u4E0D\u5165\u5E93\uFF0C\u8FD4\u56DE\u5C06\u5199\u5165\u7684\u6761\u6570\u4E0E\u8FC7\u6EE4\u7EDF\u8BA1" }
      }
    }
  },
  {
    name: "intel_query",
    description: "\u6309\u65F6\u95F4\u7A97\u3001\u5206\u7C7B\u3001\u6E90\u3001\u5173\u952E\u8BCD\u3001\u72B6\u6001\u67E5\u8BE2\u60C5\u62A5\u6761\u76EE\uFF0C\u9ED8\u8BA4\u6309\u70ED\u5EA6\u5206\u6392\u5E8F\u3002\u7528\u4E8E\u56DE\u7B54\u300C\u6700\u8FD1\u6709\u4EC0\u4E48\u514D\u8D39\u798F\u5229\u300D\u300C\u8FD9\u5468 AI \u5DE5\u5177\u70ED\u70B9\u300D\u8FD9\u7C7B\u95EE\u9898\u3002",
    inputSchema: {
      type: "object",
      properties: {
        sinceHours: { type: "number", description: "\u65F6\u95F4\u7A97\u5C0F\u65F6\u6570\uFF0C\u9ED8\u8BA4 72" },
        category: { type: "string", description: `\u5206\u7C7B\uFF1Aall \u6216 ${CATEGORIES.join(" / ")}` },
        source: { type: "string", description: "x / reddit / linuxdo / aipromonow / all" },
        q: { type: "string", description: "\u6807\u9898/\u6458\u8981/\u4F5C\u8005\u5173\u952E\u8BCD" },
        status: { type: "string", description: "new / read / saved / ignored / all" },
        minScore: { type: "number", description: "\u6700\u4F4E\u70ED\u5EA6\u5206" },
        limit: { type: "number", description: "\u6761\u6570\u4E0A\u9650\uFF0C\u9ED8\u8BA4 50" },
        sort: { type: "string", enum: ["score", "recent", "heat"] },
        obtain: { description: `\u83B7\u53D6\u65B9\u5F0F\u8FC7\u6EE4\uFF08\u4EC5 freebie \u6709\u503C\uFF09\uFF0C\u5355\u503C\u6216\u6570\u7EC4\uFF1A${OBTAIN_MODES.join(" / ")}\u3002\u300C\u771F\u798F\u5229\u300D= ['free','conditional']` },
        hideRejected: { type: "boolean", description: "\u9690\u85CF\u4E8C\u5BA1\u5224\u5426\u7684\u6761\u76EE" }
      }
    }
  },
  {
    name: "intel_digest",
    description: "\u751F\u6210\u4E00\u6BB5\u53EF\u76F4\u63A5\u7ED9\u4EBA\u770B\u7684\u60C5\u62A5\u6458\u8981\uFF1A\u603B\u91CF\u3001\u5206\u7C7B\u5206\u5E03\u3001Top \u70ED\u70B9\u3001\u514D\u8D39\u798F\u5229\u3001\u8DE8\u6E90\u70ED\u8BAE\u3001\u6E90\u5065\u5EB7\u4E0E\u672A\u786E\u8BA4\u544A\u8B66\u3002",
    inputSchema: {
      type: "object",
      properties: {
        sinceHours: { type: "number", description: "\u7EDF\u8BA1\u7A97\u53E3\uFF0C\u9ED8\u8BA4 24" },
        topN: { type: "number", description: "Top \u6761\u6570\uFF0C\u9ED8\u8BA4 10" }
      }
    }
  },
  {
    name: "intel_sources",
    description: "\u8BFB\u53D6\u5404\u6E90\u7684\u91C7\u96C6\u89C4\u683C\u4E0E\u5F53\u524D\u5065\u5EB7\u72B6\u6001\uFF08\u6700\u8FD1\u6210\u529F\u65F6\u95F4\u3001\u8FDE\u7EED\u5931\u8D25\u6B21\u6570\u3001\u7D2F\u8BA1\u5165\u5E93\u91CF\uFF09\uFF0C\u4EE5\u53CA\u6BCF\u4E2A\u6E90\u8BE5\u600E\u4E48\u6293\u7684\u63D0\u793A\u3002",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "intel_alerts",
    description: "\u8BFB\u53D6\u672A\u786E\u8BA4\u544A\u8B66\uFF08\u6E90\u5931\u8D25\u3001\u65AD\u6D41\u3001\u514D\u8D39\u798F\u5229\u3001\u8DE8\u6E90\u70ED\u8BAE\u3001\u96F6\u4EA7\u51FA\uFF09\u3002",
    inputSchema: {
      type: "object",
      properties: {
        includeAcked: { type: "boolean" },
        limit: { type: "number" }
      }
    }
  },
  {
    name: "intel_ack_alert",
    description: "\u786E\u8BA4\uFF08\u5173\u95ED\uFF09\u4E00\u6761\u544A\u8B66\u3002",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"]
    }
  },
  {
    name: "intel_mark",
    description: "\u6807\u8BB0\u4E00\u6761\u60C5\u62A5\u7684\u72B6\u6001\uFF1Aread\uFF08\u5DF2\u8BFB\uFF09/ saved\uFF08\u6536\u85CF\uFF0C\u4E0D\u4F1A\u88AB\u81EA\u52A8\u6E05\u7406\uFF09/ ignored\uFF08\u5FFD\u7565\uFF09/ new\uFF08\u590D\u4F4D\uFF09\u3002",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string" },
        status: { type: "string", enum: ["new", "read", "saved", "ignored"] }
      },
      required: ["id", "status"]
    }
  },
  {
    name: "intel_stats",
    description: "\u8BFB\u53D6\u7EDF\u8BA1\u6570\u636E\uFF1A\u603B\u91CF\u3001\u672A\u8BFB\u3001\u805A\u7C7B\u6570\u3001\u8DE8\u6E90\u805A\u7C7B\u6570\u3001\u5206\u7C7B\u5206\u5E03\u3001\u6E90\u5206\u5E03\u3001\u65F6\u95F4\u5E8F\u5217\u3001\u91C7\u96C6\u8F6E\u6B21\u8BB0\u5F55\u3002",
    inputSchema: {
      type: "object",
      properties: { sinceHours: { type: "number" } }
    }
  },
  {
    name: "intel_cluster",
    description: "\u8BFB\u53D6\u67D0\u4E2A\u8DE8\u6E90\u805A\u7C7B\u7684\u5168\u90E8\u6210\u5458\uFF08\u540C\u4E00\u4EF6\u4E8B\u5728\u51E0\u4E2A\u6E90\u5206\u522B\u600E\u4E48\u8BF4\u7684\uFF09\u3002",
    inputSchema: {
      type: "object",
      properties: { clusterId: { type: "string" } },
      required: ["clusterId"]
    }
  },
  {
    name: "intel_review_queue",
    description: "\u53D6\u5F85\u4E8C\u5BA1\u7684\u6761\u76EE\uFF08\u9ED8\u8BA4\u6309\u70ED\u5EA6\u4ECE\u9AD8\u5230\u4F4E 30 \u6761\uFF09\u4EE5\u53CA\u4E8C\u5BA1\u53E3\u5F84 rubric\u3002\u91C7\u96C6\u4E00\u8F6E\u5199\u5165\u540E\u8C03\u7528\uFF1A\u4F60\u6309 rubric \u9010\u6761\u5224\u65AD\uFF0C\u518D\u7528 intel_review \u56DE\u586B\u3002\u4E8C\u5BA1\u7ED3\u8BBA\u4F18\u5148\u4E8E\u89C4\u5219\u5206\u7C7B\uFF0C\u4F1A\u76F4\u63A5\u5F71\u54CD\u5206\u6570\u3001\u798F\u5229\u544A\u8B66\u4E0E\u9762\u677F\u7B5B\u9009\u3002",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "\u6761\u6570\uFF0C\u9ED8\u8BA4 30\uFF0C\u4E0A\u9650 100" },
        sinceHours: { type: "number", description: "\u65F6\u95F4\u7A97\uFF0C\u9ED8\u8BA4 168" },
        includeReviewed: { type: "boolean", description: "\u5305\u542B\u5DF2\u5BA1\u6761\u76EE\uFF08\u590D\u5BA1\u7528\uFF09" }
      }
    }
  },
  {
    name: "intel_review",
    description: "\u56DE\u586B\u4E8C\u5BA1\u7ED3\u8BBA\u3002\u6BCF\u6761 { id, keep, category, obtain, quality, reason }\uFF0C\u53E3\u5F84\u89C1 intel_review_queue \u8FD4\u56DE\u7684 rubric\u3002\u8FD4\u56DE\u6BCF\u6761\u7684\u65B0\u65E7\u5206\u6570\u4E0E\u5206\u6570\u6784\u6210\u3002",
    inputSchema: {
      type: "object",
      properties: {
        verdicts: {
          type: "array",
          items: {
            type: "object",
            properties: {
              id: { type: "string" },
              keep: { type: "boolean", description: "\u6709\u6CA1\u6709\u4FE1\u606F\u4EF7\u503C" },
              category: { type: "string", enum: CATEGORIES },
              obtain: { type: "string", enum: OBTAIN_MODES, description: "\u4EC5 freebie \u586B" },
              quality: { type: "number", description: "1\u20135 \u661F" },
              reason: { type: "string", description: "\u4E00\u53E5\u4E2D\u6587\u4F9D\u636E" }
            },
            required: ["id", "keep"]
          }
        }
      },
      required: ["verdicts"]
    }
  },
  {
    name: "intel_rescore",
    description: "\u96F6\u6210\u672C\u91CD\u6574\uFF1A\u89C4\u5219\u6216\u8BC4\u5206\u53E3\u5F84\u66F4\u65B0\u540E\uFF0C\u6309\u5F53\u524D\u89C4\u5219\u91CD\u7B97\u5168\u90E8\u5386\u53F2\u6761\u76EE\u7684\u5206\u7C7B\u3001\u83B7\u53D6\u65B9\u5F0F\u4E0E\u5206\u6570\uFF08\u5DF2\u4E8C\u5BA1\u7684\u4FDD\u7559\u4E8C\u5BA1\u5206\u7C7B\uFF09\uFF0C\u4E0D\u9700\u8981\u91CD\u65B0\u91C7\u96C6\u3002",
    inputSchema: {
      type: "object",
      properties: { reclassify: { type: "boolean", description: "\u672A\u5BA1\u6761\u76EE\u662F\u5426\u91CD\u8DD1\u89C4\u5219\u5206\u7C7B\uFF0C\u9ED8\u8BA4 true" } }
    }
  },
  {
    name: "intel_prune",
    description: "\u6E05\u7406\u65E7\u6570\u636E\uFF1A\u5220\u9664\u8D85\u8FC7 keepDays \u5929\u7684\u975E\u6536\u85CF\u6761\u76EE\u4E0E\u7A7A\u805A\u7C7B\u3002\u9ED8\u8BA4 30 \u5929\u3002",
    inputSchema: {
      type: "object",
      properties: { keepDays: { type: "number" } }
    }
  }
];
function doIngest({ source, items = [], runId, fetch_status: fetchStatus = "ok", fetch_error: fetchError = null }) {
  if (!SOURCE_KEYS.includes(source)) throw new Error(`\u672A\u77E5\u6765\u6E90: ${source}`);
  if (!Array.isArray(items)) throw new Error("items \u5FC5\u987B\u662F\u6570\u7EC4");
  const status = ["ok", "rate_limited", "failed"].includes(fetchStatus) ? fetchStatus : "ok";
  const run = runId ?? db.startRun(source);
  const report = ingestBatch(db, { source, items, runId: run, fetchStatus: status, fetchError });
  const alerts = evaluateAlerts(db);
  const pendingReview = db.reviewQueue({ limit: 1 }).pending;
  return { ...report, runId: run, newAlerts: alerts, pendingReview };
}
async function doCollectAipromonow({ kinds = ["deals"], pages = 3, sinceDays = null, apiKey = null, dryRun = false } = {}) {
  const key = apiKey || process.env.AIPROMONOW_API_KEY || null;
  const collected = await collectAipromonow({ kinds, pages, sinceDays, apiKey: key });
  if (dryRun) {
    return {
      dryRun: true,
      channel: collected.channel,
      stats: collected.stats,
      collectErrors: collected.errors,
      preview: collected.items.slice(0, 8).map((item) => ({
        title: item.title,
        obtain: item.obtain,
        expires_at: item.expires_at ? new Date(item.expires_at).toISOString() : null,
        url: item.url
      }))
    };
  }
  const source = "aipromonow";
  const run = db.startRun(source);
  const fetchStatus = collected.errors.length && !collected.stats.fetched ? "failed" : "ok";
  const fetchError = collected.errors.length ? collected.errors.map((e) => `${e.kind}${e.page ? `#${e.page}` : ""}: ${e.reason}`).join("; ") : null;
  const report = ingestBatch(db, { source, items: collected.items, runId: run, fetchStatus, fetchError });
  const alerts = evaluateAlerts(db);
  return {
    channel: collected.channel,
    stats: collected.stats,
    collectErrors: collected.errors,
    fetched: report.fetched,
    inserted: report.inserted,
    duplicates: report.duplicates,
    merged: report.merged,
    ingestErrors: report.errors,
    runId: run,
    newAlerts: alerts,
    pendingReview: db.reviewQueue({ limit: 1 }).pending
  };
}
function doReview({ verdicts = [] } = {}) {
  const result = db.applyReview(verdicts);
  const alerts = evaluateAlerts(db);
  return { ...result, newAlerts: alerts, pendingReview: db.reviewQueue({ limit: 1 }).pending };
}
function doDigest({ sinceHours = 24, topN = 10 } = {}) {
  const stats = db.stats({ sinceHours });
  const top = db.query({ sinceHours, limit: topN, sort: "score", status: "all" });
  const freebies = db.query({ sinceHours: Math.max(sinceHours, 72), category: "freebie", obtain: CLEAN_OBTAIN, hideRejected: true, limit: 8, status: "all" });
  const pendingReview = db.reviewQueue({ limit: 1, sinceHours: Math.max(sinceHours, 168) }).pending;
  const alerts = db.listAlerts({ limit: 20 });
  const clusters = db.db.prepare("SELECT * FROM clusters WHERE last_seen>=? ORDER BY heat DESC LIMIT 10").all(Date.now() - sinceHours * 36e5).map((c) => ({ ...c, sources: safeJson2(c.sources, []) }));
  const lines = [];
  lines.push(`# AI \u60C5\u62A5\u6458\u8981\uFF08\u6700\u8FD1 ${sinceHours} \u5C0F\u65F6\uFF09`);
  lines.push("");
  lines.push(`\u5171 ${stats.total} \u6761\uFF0C\u672A\u8BFB ${stats.unread}\uFF1B\u8DE8\u6E90\u805A\u7C7B ${stats.crossSource} \u7EC4\u3002`);
  const catLine = stats.byCategory.map((c) => `${CATEGORY_LABELS[c.category] ?? c.category} ${c.n}`).join("\u3001");
  if (catLine) lines.push(`\u5206\u7C7B\u5206\u5E03\uFF1A${catLine}`);
  const srcLine = stats.bySource.map((s) => `${sourceMeta(s.source).label} ${s.n} \u6761\uFF08\u5747\u5206 ${s.avg_score ?? 0}\uFF09`).join("\u3001");
  if (srcLine) lines.push(`\u6765\u6E90\u5206\u5E03\uFF1A${srcLine}`);
  lines.push("");
  if (top.length) {
    lines.push(`## \u70ED\u5EA6 Top ${top.length}`);
    top.forEach((item, index) => {
      const src = sourceMeta(item.source).label;
      const cross = item.cluster && item.cluster.sources.length > 1 ? ` \xB7 \u8DE8 ${item.cluster.sources.length} \u6E90` : "";
      lines.push(`${index + 1}. [${item.score}] ${item.title} \u2014 ${src}${cross}`);
      lines.push(`   ${item.url}`);
    });
    lines.push("");
  }
  if (freebies.length) {
    lines.push("## \u514D\u8D39\u798F\u5229\uFF08\u76F4\u63A5\u53EF\u9886 / \u6709\u6761\u4EF6\uFF09");
    freebies.forEach((item) => lines.push(`- [${item.score}] ${item.title} \u2014 ${sourceMeta(item.source).label} \xB7 ${OBTAIN_LABELS[item.obtain] ?? "\u672A\u5224\u5B9A"}${item.ai_reason ? `\uFF08${item.ai_reason}\uFF09` : ""}
  ${item.url}`));
    lines.push("");
  }
  if (clusters.length) {
    lines.push("## \u8DE8\u6E90\u70ED\u8BAE");
    clusters.forEach((c) => {
      if (c.item_count > 1) lines.push(`- ${c.title}\uFF08${c.sources.length} \u6E90 / ${c.item_count} \u6761 / \u70ED ${c.heat}\uFF09`);
    });
    lines.push("");
  }
  if (pendingReview) {
    lines.push(`\u8FD8\u6709 ${pendingReview} \u6761\u672A\u4E8C\u5BA1\uFF08\u5206\u6570\u76EE\u524D\u53EA\u6309\u89C4\u5219\u7B97\uFF09\uFF0C\u53EF\u8C03\u7528 intel_review_queue \u5904\u7406\u3002`);
    lines.push("");
  }
  if (alerts.length) {
    lines.push("## \u5F85\u5904\u7406\u544A\u8B66");
    alerts.forEach((a) => lines.push(`- [${a.severity}] ${a.message}`));
  }
  return {
    sinceHours,
    stats,
    top,
    freebies,
    clusters,
    alerts,
    pendingReview,
    markdown: lines.join("\n")
  };
}
async function callTool(name, args = {}) {
  switch (name) {
    case "intel_ingest":
      return doIngest(args);
    case "intel_collect_aipromonow":
      return doCollectAipromonow(args);
    case "intel_query":
      return { items: db.query(args), total: db.query({ ...args, limit: 1e3 }).length };
    case "intel_digest":
      return doDigest(args);
    case "intel_sources": {
      const states = new Map(db.db.prepare("SELECT * FROM source_state").all().map((s) => [s.source, s]));
      return {
        checklist: sourceChecklist().map((s) => ({ ...s, state: states.get(s.key) ?? null })),
        specs: SOURCES
      };
    }
    case "intel_alerts":
      return { alerts: db.listAlerts(args) };
    case "intel_ack_alert":
      return db.ackAlert(args.id);
    case "intel_mark":
      return { item: db.mark(args.id, args.status) };
    case "intel_stats":
      return db.stats(args);
    case "intel_cluster":
      return { members: clusterMembers(db, args.clusterId), cluster: db.clusterInfo(args.clusterId) };
    case "intel_review_queue":
      return { ...db.reviewQueue(args), rubric: REVIEW_RUBRIC };
    case "intel_review":
      return doReview(args);
    case "intel_rescore":
      return db.rescore(args);
    case "intel_prune":
      return db.prune(args);
    default:
      throw new Error(`\u672A\u77E5\u5DE5\u5177: ${name}`);
  }
}
var rpc = {
  "intel.ingest": (args) => doIngest(args),
  "intel.collectAipromonow": (args) => doCollectAipromonow(args),
  "intel.query": (args) => ({ items: db.query(args), categories: CATEGORY_LABELS }),
  "intel.stats": (args) => db.stats(args),
  "intel.alerts": (args) => ({ alerts: db.listAlerts(args) }),
  "intel.ack": (args) => db.ackAlert(args.id),
  "intel.mark": (args) => ({ item: db.mark(args.id, args.status) }),
  "intel.digest": (args) => doDigest(args),
  "intel.sources": () => {
    const states = new Map(db.db.prepare("SELECT * FROM source_state").all().map((s) => [s.source, s]));
    return { checklist: sourceChecklist().map((s) => ({ ...s, state: states.get(s.key) ?? null })), specs: SOURCES };
  },
  "intel.cluster": (args) => ({ members: clusterMembers(db, args.clusterId), cluster: db.clusterInfo(args.clusterId) }),
  "intel.meta": () => ({
    plugin: PLUGIN,
    version: VERSION,
    dataDir: DATA_DIR,
    categories: CATEGORIES.map((key) => ({ key, label: CATEGORY_LABELS[key] })),
    obtain: OBTAIN_MODES.map((key) => ({ key, label: OBTAIN_LABELS[key], clean: CLEAN_OBTAIN.includes(key) })),
    sources: Object.fromEntries(Object.entries(SOURCES).map(([k, v]) => [k, { label: v.label, color: v.color, loginRequired: v.loginRequired }]))
  }),
  "intel.prune": (args) => db.prune(args),
  "intel.reviewQueue": (args) => ({ ...db.reviewQueue(args), rubric: REVIEW_RUBRIC }),
  "intel.review": (args) => doReview(args),
  "intel.rescore": (args) => db.rescore(args)
};
await startService({
  plugin: PLUGIN,
  version: VERSION,
  portBase: PORT_BASE,
  portTries: 10,
  dataDir: DATA_DIR,
  appDir: APP_DIR,
  tools,
  callTool,
  rpc
});
function safeJson2(value, fallback) {
  if (value == null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
