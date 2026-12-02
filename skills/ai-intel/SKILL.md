---
name: ai-intel
description: 用 AI 情报空间插件采集与消费全网 AI 情报。当需要抓取 X / Reddit / LINUX DO 上的 AI 工具、免费福利、模型发布、开源项目和技术热点，把它们写入情报库，或查询「最近有什么值得看的 AI 动态」「这周有哪些免费额度」时使用。也用于执行定时采集任务与排查情报源故障。
group: Proma 平台
version: "1.0.0"
---

# AI 情报空间

情报库由两部分组成：**采集**由你用内置浏览器完成（本机网络环境下服务器直连 X / Reddit / LINUX DO 都会被 403 拦截），**去重、聚类、分类、评分、告警**由插件的 `intel_*` MCP 工具完成。

**唯一的例外是 `aipromonow`（AI 优惠雷达）**：站点不拦服务端，采集在插件进程内完成，一条 `intel_collect_aipromonow` 就够，**不要用浏览器**。

你的职责只有一件：**把原始条目抓回来，交给 `intel_ingest`（aipromonow 除外）**。不要再自己判断重复、分类或打分——那些是服务端的单一事实源，重复判断只会让两套标准漂移。

---

## 为什么必须用浏览器

2026-11-21 本机实测（这就是不要改用 curl 的理由）：

| 源 | curl（含代理/curl_cffi） | 内置浏览器 |
| --- | --- | --- |
| `linux.do` | 403，Cloudflare `Just a moment...` | ✅ 可读 `/latest.json` |
| `reddit.com` | 403，`You've been blocked by network security` | ✅ 已登录时可读，未登录被拦 |
| `x.com` | 无法（需要登录态） | ✅ 已登录，时间线可读 |
| `aipromonow.com` | ✅ 200，无需登录 | 不需要（走 `intel_collect_aipromonow`） |

结论：**前三源一律用 `Browser*` 工具**，用 curl 抓只会浪费一轮；**aipromonow 反过来，别用浏览器**。

---

## 采集一轮的完整流程

### 第 0 步：确认浏览器与登录态

```
BrowserListTabs → 复用现有工作标签；没有就 BrowserNewTab
```

- LINUX DO 不需要登录。
- Reddit 未登录会被拦，页面会明确写 `log in to your Reddit account or use your developer token`。这时不要重试、不要换 UA 硬闯，直接**按「源不可达」处理并如实报告**，把登录这件事交给用户在面板「源连接」里完成。
- X 需要登录态；未登录会看到 `Log in` 按钮。

### 第 1 步：LINUX DO（最稳，先抓）

```
BrowserNavigate → https://linux.do/latest.json?page=1
BrowserNavigate → https://linux.do/top.json?period=daily
```

页面是纯 JSON，用 `BrowserExecuteJavaScript` 解析（**不要**用 BrowserExtract 读 JSON，会丢字段）：

```js
(() => {
  const d = JSON.parse(document.body.innerText);
  const users = new Map((d.users || []).map(u => [u.id, u.username]));
  return (d.topic_list.topics || []).map(t => {
    const poster = (t.posters || [])[0] || {};
    return {
      source_id: String(t.id),
      url: 'https://linux.do/t/' + t.id,
      title: t.title,
      author: users.get(poster.user_id) || t.last_poster_username || null,
      summary: t.excerpt || null,
      posted_at: t.created_at,
      engagement: { replies: t.posts_count, views: t.views, likes: t.like_count },
      raw: { category_id: t.category_id, pinned: t.pinned, closed: t.closed }
    };
  });
})()
```

`page=1` 与 `top?period=daily` 各取 30 条即可。**不要翻太多页**，历史数据下一轮会自己补上。

### 第 2 步：Reddit

```
BrowserNavigate → https://www.reddit.com/r/LocalLLaMA/hot.json?limit=25
```

子版按需，默认这几个：`LocalLLaMA`、`OpenAI`、`ClaudeAI`、`ChatGPT`、`singularity`。
被拦截时（页面含 `blocked by network security`）直接跳过该源并记录失败，**不要连续重试**。

```js
(() => {
  const d = JSON.parse(document.body.innerText);
  return (d.data.children || []).map(c => {
    const p = c.data;
    return {
      source_id: p.id,
      url: 'https://www.reddit.com' + p.permalink,
      title: p.title,
      author: p.author,
      summary: (p.selftext || '').slice(0, 400) || null,
      posted_at: p.created_utc,
      engagement: { upvotes: p.score, comments: p.num_comments },
      raw: { subreddit: p.subreddit, flair: p.link_flair_text }
    };
  });
})()
```

`posted_at` 给秒级时间戳即可，服务端会自动识别。

### 第 3 步：X

X 的页面是 SPA，`hot.json` 这种捷径不存在。用搜索页读 DOM：

```
BrowserNavigate → https://x.com/search?q=<关键词>&f=live
```

关键词建议（每轮取 2–4 个，不要贪多）：

- `AI tool min_faves:200`
- `"free credits" OR 免费 OR 白嫖 AI`
- `Claude Code OR Codex OR Cursor`
- `model release OR 发布 模型`

**关键：依赖渲染的页面要先 `present: true` 展示，否则后台标签不产生动画帧，懒加载不会触发。** 滚动用 `BrowserScroll` 而不是 PageDown：

```js
(() => {
  const out = [];
  for (const article of document.querySelectorAll('article[data-testid="tweet"]')) {
    const link = article.querySelector('a[href*="/status/"]');
    const textEl = article.querySelector('[data-testid="tweetText"]');
    const userName = article.querySelector('[data-testid="User-Name"]');
    if (!link || !textEl) continue;
    const href = link.getAttribute('href') || '';
    const match = href.match(/\/([^/]+)\/status\/(\d+)/);
    if (!match) continue;
    const num = (testid) => {
      const node = article.querySelector('[data-testid="' + testid + '"]');
      const text = node ? (node.getAttribute('aria-label') || node.innerText || '') : '';
      const m = String(text).replace(/,/g, '').match(/([\d.]+)\s*([kKmM万])?/);
      if (!m) return 0;
      const base = parseFloat(m[1]);
      const unit = (m[2] || '').toLowerCase();
      return Math.round(base * (unit === 'k' ? 1e3 : unit === 'm' ? 1e6 : unit === '万' ? 1e4 : 1));
    };
    out.push({
      source_id: match[2],
      url: 'https://x.com' + href.split('?')[0],
      title: (textEl.innerText || '').split('\n')[0].slice(0, 180),
      summary: (textEl.innerText || '').slice(0, 600),
      author: userName ? (userName.innerText || '').split('\n')[1] : match[1],
      engagement: { likes: num('like'), replies: num('reply'), reposts: num('retweet') },
      posted_at: null
    });
  }
  return out;
})()
```

只抓**可见且已加载**的推文（一般 10–20 条）。`posted_at` 拿不到就留空，服务端按入库时间算。

### 第 3.5 步：AI 优惠雷达（aipromonow，不需要浏览器）

这个源自带「领取资格、有效期、截止日、优惠码、失效状态」，是回答「有什么能白嫖」最准的一手数据，**一条工具调用即可**：

```
mcp__plugin_ai_intel_intel__intel_collect_aipromonow
{ kinds: ["deals"], pages: 3 }
```

- `kinds`：`deals`（优惠与免费额度）/ `checkins`（签到领 Token）/ `free-models`（免费 API 中转站）。默认只抓 deals。
- `pages`：1–18，默认 3。列表按更新时间倒序，前 3 页≈最近一周；老数据下一轮自然补上。
- `sinceDays`：只要最近 N 天更新的；整页都超窗会提前停，省请求。
- `dryRun: true`：只看会写入什么，不落库。

工具内部已经替你做了三件事，**不要重复做**：

1. **丢弃失效条目**——站点 `status` 非 `live`/`verified` 的一律不收（实测约三成已失效）
2. **丢弃已过截止时间的条目**（`claimDeadline` / `closesAt` / `expiresAt`）
3. **精确判定领取方式**——用 `eligibility` 判「有条件」、`benefitDuration` 判「试用」、纯折扣判「需付费」，比关键词兜底准

因此**不要再对这个源调 `intel_ingest`**：同一批数据会全部计为 duplicates。

配置了环境变量 `AIPROMONOW_API_KEY`（或调用时传 `apiKey`）就走官方 API（每账号 1000 次/天），否则解析网页数据。返回里的 `channel` 会告诉你是 `api` 还是 `html`。

### 第 4 步：写入

三个源分别调用一次，不要混在一个批次里（`source` 是单值）：

```
mcp__plugin_ai_intel_intel__intel_ingest
{ source: "linuxdo", items: [...] }
{ source: "reddit",  items: [...] }
{ source: "x",       items: [...] }
```

返回里有 `inserted`（真正新增）、`duplicates`（精确重复）、`merged`（近似重复并入已有聚类）、`errors`。**这三个数就是去重是否有效的证据**，汇报时必须带上。

**某个源没抓到时也要调用一次**，用 `fetch_status` 如实报告，让源健康状态准确：

| 情况 | 调用 |
| --- | --- |
| HTTP 429 / Too Many Requests | `{ source, items: [], fetch_status: "rate_limited", fetch_error: "HTTP 429" }` 记为降级，不累加连续失败，下一轮再试 |
| 拦截页、未登录、解析失败 | `{ source, items: [], fetch_status: "failed", fetch_error: "…" }` 累加连续失败，≥3 会告警 |

### 第 5 步：二审

规则分类只看关键词，会把「抽奖」「试用」「求助帖」误判成福利或高分。二审由你来做，不需要额外 API key：

```
mcp__plugin_ai_intel_intel__intel_review_queue { limit: 30 }
```

返回 `items`（按热度从高到低的未审条目）和 `rubric`（判定口径）。**严格按 rubric 逐条判断**，然后一次性回填：

```
mcp__plugin_ai_intel_intel__intel_review
{ verdicts: [ { id, keep, category, obtain, quality, reason }, ... ] }
```

口径要点（以 rubric 原文为准）：

- 依据是帖子内容，不是来源名称，也不是标题里有没有「免费 / 额度 / 会员」。
- `freebie` 必须有明确可领取的对象；测评、横评、使用感受不是福利。
- `obtain` 只给 freebie 填：`free` 点开就能领 / `conditional` 要注册、实名、回帖、邀请 / `lottery` 抽奖 / `trial` 到期收费 / `promo` 推广引流 / `paid` 要付钱。
- `oss` 必须有仓库、协议或源码依据。
- `quality` 1–5 星；`keep: false` 会把分数压到 25 以下。

二审结论优先于规则：分类会被改写，「免费福利」告警只对 `free` / `conditional` 且未判否的条目触发。单轮审不完就审热度最高的 30 条，剩下的留给下一轮。

### 第 6 步：汇报

```
mcp__plugin_ai_intel_intel__intel_digest { sinceHours: 24, topN: 10 }
```

把 `markdown` 作为汇报主体，再补一句本轮各源的 fetched / inserted / errors。**不要复述全部条目**，用户要在面板里看完整列表。

---

## 定时任务里的行为

被定时任务唤起时（无人值守），额外遵守：

1. **先查状态再抓**：`intel_sources` 看哪些源连续失败。连续失败 ≥3 的源**本轮跳过**，不要每轮都撞同一堵墙。
2. **限时**：单源最多 3 次页面操作，拿不到就记失败继续下一个源。不要卡在一个源上。
3. **零产出要说明**：如果三个源全部 0 新增，明确写「本轮无新增，可能原因：登录态失效 / 页面结构变化 / 时间窗内确无新内容」，不要含糊说"已完成"。
4. **写入后做二审**：调用 `intel_review_queue`，审前 30 条再回填，不要跳过。
5. **结尾必须调用 `intel_digest`**，让告警表更新。

---

## 查询与消费

用户问「最近有什么值得看」「有没有免费额度」「X 上在聊什么」时：

- 先 `intel_query`（`sinceHours` 24/72/168，`category` 选 `freebie` / `tool` / `model` / `oss`），按 `score` 排序。
- 要判断是不是同一件事在多处被说：看返回项的 `cluster.sources`，或 `intel_cluster` 拉成员。
- 需要一句话总结：`intel_digest`，直接用它的 `markdown`。

分类含义：`freebie` 免费福利、`model` 模型发布、`oss` 开源项目、`tool` 工具新品、`paper` 论文、`tutorial` 教程、`hotspot` 行业热点、`discussion` 讨论求助。

- 问「有什么能白嫖的」：`intel_query { category: "freebie", obtain: ["free", "conditional"], hideRejected: true }`，抽奖、试用、推广不算。
- **优惠类问题先补一次 aipromonow**：`intel_collect_aipromonow { kinds: ["deals", "checkins"] }` 再查询。它带真实截止日与领取资格，比帖子里的二手信息可靠；`intel_query` 默认不返回已过截止日的条目。
- 每条返回带 `heat`（互动热度）、`score`（最终分）和 `score_notes`（打折原因，如「抽奖 ×0.5」「疑问/求助 ×0.6」「二审 4 星」），解释排序时直接引用。
- 改了规则或评分口径后，调用 `intel_rescore` 重算历史数据，不用重新采集。

---

## 源故障排查

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| Reddit 返回 `blocked by network security` | 没有登录态 | 让用户在浏览器登录 reddit，或改用 OAuth token |
| LINUX DO 返回 `Just a moment...` | Cloudflare 挑战 | 用浏览器打开 `linux.do` 主页过一次挑战，再回 JSON |
| X 抓不到推文 | 标签在后台未展示，懒加载没触发 | `present: true` 展示后重试，并用 `BrowserScroll` |
| `zero_yield` 告警 | 最近两轮全失败 | 按上表逐源定位；连续失败 ≥3 的源先停 |
| 面板「需登录」标记 | 该源还没成功采集过 | 按源状态行提示完成登录 |
| aipromonow 报 `collectErrors` | 站点临时故障或结构变化 | 先 `dryRun: true` 看错误；RSC 解析失败会自动退回 JSON-LD（只有标题与链接，字段降级但不断流） |
| aipromonow `fetched > 0` 但 `inserted = 0` | 条目全被失效/过期过滤 | 正常，看返回的 `stats.skipped` 确认是 `status` 还是 `expired` |

---

## 不要做

- 不要用 curl / fetch 抓 X / Reddit / LINUX DO（一定 403）；反过来也不要用浏览器抓 aipromonow（服务端能直连，用浏览器只是浪费轮次）。
- 不要对 aipromonow 再调 `intel_ingest`（`intel_collect_aipromonow` 已经写入，重复调只会全计 duplicates）。
- 不要在 `intel_ingest` 里塞自己去重后的结果——服务端会再判一次，但请让服务端做判定，这样阈值只有一套。
- 不要一次 ingest 上千条（单批建议 ≤120 条），也不要翻 10 页历史。
- 不要编造 `engagement` 或 `posted_at`；拿不到就省略字段。
- 不要把「登录一次就好」的操作变成每轮重试。
