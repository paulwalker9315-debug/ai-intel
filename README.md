# AI 情报空间（ai-intel）

一个 **Proma 插件**：把全网散落的 AI 动态收进一个可查询、可去重、可评分的本地情报库。

四路情报源 —— X / Reddit / LINUX DO / AI 优惠雷达（aipromonow）—— 采集后统一做 URL 规范化、精确与近似去重、跨源聚类、规则分类、热度评分，再由 Agent 二审复核。面板提供看板、时间序列、源健康与异常告警；Agent 侧通过 MCP 暴露 14 个工具，可以直接问「最近有什么能白嫖的 AI 会员」「这周 AI 工具热点」。

- 清单 `plugin.json` 声明 `panels`（右侧看板）与 `mcp.json`（常驻后端同时当 MCP 服务器）
- 后端是单文件 ESM（`server.mjs`），只依赖 Node 内置模块
- 数据库是本地 SQLite 文件，落在插件的私有数据目录，不上传任何地方

## 面板

![面板](docs/panel.png)

<!-- 首次公开发布时可补截图；没有截图就把这一节删掉 -->

- **看板**：总量 / 未读 / 聚类数 / 跨源聚类数，分类与源分布，最近采集轮次
- **列表**：按热度分排序，支持时间窗、分类、来源、关键词、状态（未读 / 收藏 / 忽略）过滤
- **跨源聚类**：同一件事在几个源分别怎么说的，点开看全部成员
- **源健康**：每个源最近成功时间、连续失败次数、累计入库量
- **告警**：源失败、断流、免费福利、跨源热议、零产出

## 采集是怎么做的

| 源 | 方式 | 说明 |
| --- | --- | --- |
| X | Agent 侧采集 + `intel_ingest` 写入 | 服务端不直连 X，避免把账号态塞进插件 |
| Reddit | 同上 | 同上 |
| LINUX DO | 同上 | 同上 |
| AI 优惠雷达 | **服务端直连** | `intel_collect_aipromonow` 自己抓（官方 API 或网页 RSC 数据），不需要浏览器 |

前三个源由 Agent 用受管浏览器读页面，再用 `intel_ingest` 批量写入；服务端负责规范化、去重、聚类、分类、评分。aipromonow 单独走服务端直连，因为它有稳定的数据结构，且要处理「活动已失效」「已过截止时间」这类过滤。

### 去重与聚类

- URL 规范化后做**精确去重**（同一条被多个源转述只留一份）
- 标题分词（含 bigram）+ 相似度做**近似去重**，阈值内合并
- 同主题跨源命中聚成 **cluster**，跨源聚类数直接反映「几个源都在说这件事」

### 分类与评分

规则先给一版分类（`freebie` / `model` / `oss` / `tool` / `paper` / `tutorial` / `hotspot` / `discussion` / `other`）与「领取方式」（`free` / `conditional` / `lottery` / `trial` / `promo` / `paid`），再按互动量、时效、跨源命中数算热度分。

规则一定有错判，所以留了**二审**通道：`intel_review_queue` 取出待审条目并给出 rubric，Agent 逐条判断后用 `intel_review` 回填。二审结论优先于规则分类，会直接影响分数、福利告警与面板筛选。

## 安装

把本目录交给 Proma：能力中心 → 插件 → 安装。安装后插件默认**未启用**，需要打开启用开关，面板才会出现在左侧「插件」分区。

插件声明的最小宿主版本是 `>=0.1.96`，能力只用到 `host.quote` 与 `host.browser`，不需要 full-access。

## 构建

```bash
npm i          # 装 esbuild（devDependencies）
node build.mjs # 产物：server.mjs / panel/index.html
```

产物只有两个：

- `server.mjs` —— esbuild 打成单文件 ESM，只依赖 Node 内置模块
- `panel/index.html` —— 引导页，由 `scripts/make-panel-entry.mjs` 生成
- `web/index.html` —— 面板 SPA，**手写单文件**，构建期只做占位校验，不参与打包

如果不想在本仓库装 `node_modules`，也可以用环境变量指向别处已安装的 esbuild：

```bash
ESBUILD_PATH=/path/to/node_modules/esbuild node build.mjs
```

## 自检

```bash
node scripts/verify.mjs --dir .    # 起 server.mjs → /health → /app/ → 只读 RPC → mcp tools/list
```

冒烟清单在 `smoke.json`（`intel.meta / stats / query / sources / alerts / reviewQueue / digest` 这些只读方法）。

注意：`mcp.json` 里的 `PANEL_PORT_BASE` 默认 41373。若本机已有一个面板后端在跑，自检要先把 `mcp.json` 拷到临时目录、把端口改到别的值再跑，否则会连到**旧进程**得到假通过。

## 目录

```
ai-intel/
├── plugin.json                 # id / version / trust / capabilities / panels
├── mcp.json                    # 常驻后端：node server.mjs（stdio MCP + HTTP 面板）
├── build.mjs                   # esbuild 打包 + 引导页生成
├── src/server/
│   ├── index.mjs               # 入口：MCP tools + /rpc + /app/
│   ├── db.mjs                  # SQLite 表结构、分词、相似度、去重
│   ├── pipeline.mjs            # 采集 → 规范化 → 去重 → 聚类 → 分类 → 评分
│   ├── judge.mjs               # 二审 rubric 与回填
│   ├── sources.mjs             # 源规格与健康状态
│   └── aipromonow.mjs          # AI 优惠雷达直连采集
├── web/index.html              # 面板 SPA（手写单文件）
├── panel/index.html            # 构建生成的引导页（勿手改）
├── skills/ai-intel/SKILL.md    # Agent 侧使用说明
├── scripts/                    # 自检与一次性脚本
└── smoke.json                  # 只读冒烟清单
```

## 设计取舍

- **不让服务端直连 X / Reddit / LINUX DO**：这三个站点的可读性依赖登录态与反爬博弈，塞进插件会变成维护负担。交给 Agent 的浏览器能力去读，服务端只负责它擅长的结构化处理。
- **规则 + 二审而不是纯模型**：分类与评分要可解释、可重算。`intel_rescore` 能在不重新采集的情况下按新规则重算全部历史条目（已二审的保留二审分类）。
- **provider.token 绝不落库**：免费中转站目录里的密钥属于第三方公开凭据，写入时用白名单裁剪，只保留展示所需字段。
- **状态标记有语义**：`saved` 不会被自动清理，`ignored` 是用户明确否掉的条目，`new` 才是待处理队列。

## 许可

MIT，见 [LICENSE](LICENSE)。
