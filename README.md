# Quill · 在线词典

Quill 是一个纯前端的静态在线词典。输入英文单词或中文释义即可筛选词条，查看音标、词性、中英文释义、双语例句和变形；喜欢的词可以收藏在浏览器本地，亮色 / 暗色主题随时切换。

站点不依赖后端服务，词条数据随构建生成静态文件，托管在 Netlify 的静态 CDN 上。

在线地址：<https://quill-dict.netlify.app>

## 技术栈

| 项目 | 选择 |
| --- | --- |
| 框架 | Next.js 14（App Router） |
| 语言 | TypeScript（`strict`） |
| 样式 | Tailwind CSS 3.4，`darkMode: 'class'` |
| 数据 | `data/words.json`，构建期读取并拆分 |
| 导出 | `output: 'export'`，产物在 `out/` |
| 托管 | Netlify（纯静态，无 Functions） |

## 快速开始

环境要求：Node.js 20 LTS（最低 18.17），npm。

```bash
npm install
npm run dev        # 开发模式 http://localhost:3000
```

构建与本地预览：

```bash
npm run typecheck  # TypeScript 检查
npm run build      # 生成静态站点到 out/
npm run preview    # 本地静态服务器，http://localhost:4173
```

`predev` / `prebuild` 会自动执行 `scripts/build-data.mjs`，把 `data/words.json` 拆成搜索索引和首字母详情 chunk。`npm run preview` 只读取已构建的 `out/`，需要先执行 `npm run build`。

## 构建架构

详情页不是“每个词一张 HTML”，而是混合模式：

```text
/                         首页（静态）
/word/                   详情壳（静态）
/word/<slug>/            只为核心词预生成的静态详情
public/data/
  search-index.json       首页搜索索引
  words/a.json … z.json   详情数据，按首字母懒加载
public/_redirects         /word/* → /word/index.html（200 rewrite）
```

- 首页只加载 `search-index.json`，不携带完整释义和例句。
- 核心词由 `generateStaticParams` 预生成，保留独立 HTML 与 metadata。
- 其余词条由 `/word` 壳读取 URL slug，再拉取对应首字母 chunk 渲染。
- 新增词条不会增加构建页面数量，除非它进入核心词范围。
- 核心词数量由 `STATIC_WORD_LIMIT` 控制，默认 300；当前核心数据已导入 3672 个 headword。

列表中的词条链接必须使用普通 `<a>`，不能使用 `next/link`：未预生成的路径需要整页跳转，交给 Netlify rewrite，而不是让 Next 客户端路由去请求不存在的 RSC 页面。

## 目录结构

```text
.
├─ app/
│  ├─ layout.tsx
│  ├─ page.tsx
│  ├─ globals.css
│  ├─ not-found.tsx
│  └─ word/
│     ├─ page.tsx              # 详情壳
│     └─ [word]/page.tsx       # 核心词静态详情
├─ components/
│  ├─ DictionaryBrowser.tsx    # 首页查询区
│  ├─ SearchBar.tsx
│  ├─ AlphabetIndex.tsx
│  ├─ FilterTabs.tsx
│  ├─ WordList.tsx
│  ├─ FavoriteButton.tsx
│  ├─ Pagination.tsx
│  ├─ EmptyState.tsx
│  ├─ Header.tsx
│  ├─ ThemeToggle.tsx
│  ├─ QuillMark.tsx
│  ├─ WordDetail.tsx           # 静态页与壳共用
│  └─ WordDetailShell.tsx      # 客户端兜底详情
├─ hooks/
│  ├─ useFavorites.ts
│  └─ useTheme.ts
├─ lib/
│  ├─ types.ts                 # Word / WordSense / SearchEntry
│  ├─ labels.ts                # 标签与变形显示名
│  ├─ words.ts                 # 数据校验、slug、静态词选择
│  ├─ search.ts                # 首页过滤与分页
│  ├─ favorites.ts
│  └─ theme.ts
├─ scripts/
│  ├─ build-data.mjs           # 拆分搜索索引与 chunk
│  └─ preview.mjs              # 模拟 Netlify rewrite 的本地预览
├─ data/words.json             # 唯一数据源
├─ public/_redirects
├─ netlify.toml
├─ next.config.mjs
├─ tailwind.config.ts
└─ package.json
```

## 数据来源与许可

- 词表、中英文释义、词性、变形：ECDICT（MIT）
- 音标：以英式 IPA 为主（ipa-dict MIT，重音位置与符号已规范化），缺失时回退 ECDICT
- 例句：Tatoeba（CC BY 2.0 FR），页脚已署名；命中时会过滤不适宜中学场景的内容

当前核心数据共 3672 条，其中 3390 条带双语例句；282 条暂无例句，详情页显示“例句待补充”。扩展词（四级高频、学术词汇、派生词、熟词僻义、短语）后续分批加入。

## 数据格式（v2）

`data/words.json` 是对象数组，每条对应一个 headword。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `word` | string | 展示用词条，如 `take off` |
| `slug` | string | URL slug，如 `take-off`；必须唯一 |
| `phonetic` | string | 带斜杠的 IPA |
| `tags` | string[] | `zk` 初中、`gk` 高中、`cet4`、`academic`、`derived`、`polysemy`、`phrase` |
| `senses` | object[] | 至少一个义项；每个含词性、中英释义、双语例句 |
| `forms` | object | 可选；复数、过去式、过去分词、现在分词、第三人称、比较级、最高级 |
| `type` | string | 可选；`word` 或 `phrase` |

示例：

```json
{
  "word": "bank",
  "slug": "bank",
  "phonetic": "/bæŋk/",
  "tags": ["zk", "gk", "polysemy"],
  "senses": [
    {
      "partOfSpeech": "n.",
      "definitionCn": "银行",
      "definitionEn": "An institution that keeps and lends money.",
      "exampleEn": "She works at a bank in the city center.",
      "exampleCn": "她在市中心的一家银行工作。"
    },
    {
      "partOfSpeech": "n.",
      "definitionCn": "河岸",
      "definitionEn": "The land along the side of a river.",
      "exampleEn": "We sat on the bank of the river.",
      "exampleCn": "我们坐在河岸上。"
    }
  ],
  "forms": { "plural": "banks" }
}
```

- 同一个词的多义项放同一个 `senses` 数组，不要拆成多条。
- 短语使用独立 `slug`，显示词保留空格，如 `word: "take off"`、`slug: "take-off"`。
- 标签只用于展示和后续筛选，范围数字不写进页面文案。

### 新增词条

1. 在 `data/words.json` 中追加对象，保证 `slug` 唯一且等于 `word` 的 slug 化结果。
2. 执行 `npm run build`。构建会校验字段、slug、标签和变形；错误会直接失败。
3. `scripts/build-data.mjs` 自动生成搜索索引和详情 chunk；核心词详情页由 `generateStaticParams` 生成。

## 搜索与分页

- 关键词 trim + 小写，匹配 `word` / `slug` 子串或任一义项的中文释义。
- 关键词、首字母、收藏范围三者同时生效。
- 按字母序展示，每页 50 条。
- 筛选状态不写入 URL。

## 静态导出说明

[next.config.mjs](next.config.mjs) 配置 `output: 'export'`、`trailingSlash: true`、`images.unoptimized`。因此：

- 没有 API Route、Server Action、middleware 或运行时后端。
- 构建页面数 = 首页 + 详情壳 + 核心词静态页 + 404，不随全量词条数增长。
- 搜索、分页、收藏、主题全部在浏览器完成。
- 长尾词由 Netlify `_redirects` 兜底；未知词在客户端显示“没有找到”，HTTP 状态为 200。

## 部署到 Netlify

[netlify.toml](netlify.toml) 已配置：

```toml
[build]
  command = "npm run build"
  publish = "out"

[build.environment]
  NODE_VERSION = "20"
  NEXT_TELEMETRY_DISABLED = "1"
```

并包含 `/_next/static/*` 长缓存与 `/data/*` 重新校验的响应头。

当前 `main` 已关联 Netlify 生产站点，推送提交会自动触发构建；也可以在 Netlify 后台手动触发 Deploy。站点设置中保留了 `NETLIFY_NEXT_PLUGIN_SKIP=true`，避免 Next SSR runtime 介入纯静态导出。

### 更新数据

修改 `data/words.json` 并推送到 `main`，Netlify 会运行 `prebuild` 重新生成 `public/data` 并构建。静态站点没有运行时数据库，数据变更必须经过一次构建。

## 本地验收

```bash
npm run typecheck
npm run build
npm run preview
```

- 首页显示 3672 个词条，每页 50 条，分页器显示 74 页。
- 搜索“短暂”返回 `ephemeral` 等 3 条结果。
- 核心词 `/word/bank/` 为静态页，显示两个义项。
- 非预生成词 `/word/ephemeral/` 由详情壳加载，标题和内容正常。
- `/word/notreal/` 显示“没有找到这个词条”。
- 收藏、主题切换刷新后保持。

## 已知限制

- 长尾词没有独立 HTML 和独立 metadata；核心词才有 SEO 页面。
- 未知词通过 rewrite 进入壳，HTTP 状态为 200。
- 标签目前只展示，没有标签筛选入口。
- 变形只展示在词条页，搜索暂不索引变形形式。
- 3672 条核心数据来自 ECDICT/Tatoeba，属于标准增强第一版；释义与例句仍需按抽检结果精修。
- 282 条暂无例句；扩展词尚未批量导入。
