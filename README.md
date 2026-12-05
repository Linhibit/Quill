# Quill · 在线词典

Quill 是一个纯前端的静态在线词典。输入英文单词或中文释义即可筛选词条，查看音标、词性、中英文释义与双语例句；喜欢的词可以收藏在浏览器本地，亮色 / 暗色主题随时切换。

站点不依赖后端服务，所有词条在构建时读取，详情页全部预生成，可直接托管在 Netlify 的静态 CDN 上。

在线地址：<https://quill-dict.netlify.app>

## 技术栈

| 项目 | 选择 |
| --- | --- |
| 框架 | Next.js 14（App Router） |
| 语言 | TypeScript（`strict`） |
| 样式 | Tailwind CSS 3.4，`darkMode: 'class'` |
| 数据 | `data/words.json`，构建时导入 |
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
npm run preview    # 用静态服务器预览 out/，http://localhost:4173
```

`npm run preview` 只读取已经构建好的 `out/`，所以需要先执行 `npm run build`。

## 页面与功能

- `/`：首页。搜索框（英文单词 / 中文释义）、A-Z 首字母索引、全部词条 / 我的收藏切换、每页 50 条的分页列表。
- `/word/[word]/`：词条详情。展示单词、音标、词性、中文释义、英文释义、英文例句、中文例句，并提供收藏按钮。
- 收藏：列表星标与详情页按钮共用同一状态，存于 `localStorage`，无需登录。
- 主题：亮色 / 暗色切换，首次访问跟随系统偏好，手动切换后写入 `localStorage`。
- 404：未收录的词条路径与未知路径使用静态 `404.html`。

本地存储 key：

| Key | 内容 |
| --- | --- |
| `quill:favorites` | 收藏的单词数组，如 `["subtle","thrive"]` |
| `quill:theme` | `"light"` 或 `"dark"` |

## 目录结构

```text
.
├─ app/
│  ├─ layout.tsx              # 根布局、字体、主题初始化、页头页脚
│  ├─ page.tsx                # 首页
│  ├─ globals.css             # Tailwind 入口与主题变量
│  ├─ not-found.tsx           # 404 页面
│  └─ word/[word]/page.tsx    # 词条详情，generateStaticParams 预生成
├─ components/
│  ├─ DictionaryBrowser.tsx   # 首页查询区状态编排
│  ├─ SearchBar.tsx
│  ├─ AlphabetIndex.tsx
│  ├─ FilterTabs.tsx
│  ├─ WordList.tsx
│  ├─ FavoriteButton.tsx
│  ├─ Pagination.tsx
│  ├─ EmptyState.tsx
│  ├─ Header.tsx
│  ├─ ThemeToggle.tsx
│  └─ QuillMark.tsx
├─ hooks/
│  ├─ useFavorites.ts
│  └─ useTheme.ts
├─ lib/
│  ├─ types.ts                # Word 类型
│  ├─ words.ts                # 数据导入、校验、过滤、分页
│  ├─ favorites.ts            # 收藏的 localStorage 存储
│  └─ theme.ts                # 主题读写与防闪烁脚本
├─ data/words.json            # 唯一数据源
├─ next.config.mjs            # 静态导出配置
├─ netlify.toml               # Netlify 构建与缓存配置
├─ tailwind.config.ts
├─ postcss.config.mjs
├─ tsconfig.json
└─ package.json
```

## 数据格式

`data/words.json` 是对象数组，每条对应一个词条。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `word` | string | 小写英文单词，全站唯一；同时作为详情页 slug |
| `phonetic` | string | 带斜杠的 IPA 音标，如 `/ˈsʌtl/` |
| `partOfSpeech` | string | 词性缩写，如 `n.`、`v.`、`adj.`；多词性用 `/` 连接 |
| `definitionCn` | string | 中文释义，多义项用 `；` 分隔，参与中文搜索 |
| `definitionEn` | string | 英文释义 |
| `exampleEn` | string | 英文例句 |
| `exampleCn` | string | 例句的中文翻译 |

示例条目：

```json
{
  "word": "wander",
  "phonetic": "/ˈwɒndə(r)/",
  "partOfSpeech": "v.",
  "definitionCn": "漫步；闲逛；徘徊",
  "definitionEn": "To walk slowly around a place, often without a clear purpose or direction.",
  "exampleEn": "We wandered through the old town until sunset.",
  "exampleCn": "我们在老城里闲逛，直到日落。"
}
```

### 新增词条

1. 在 `data/words.json` 数组末尾追加一个同样结构的对象，`word` 使用小写且不要与已有词条重复。
2. 执行 `npm run build`。构建时会校验所有字段非空、单词唯一；有问题的数据会直接让构建失败并给出提示。
3. 详情页由 `generateStaticParams` 自动生成，不需要改路由或组件代码。

一词一条：同一单词有多个词性时合并进同一条记录，`partOfSpeech` 用 `/` 连接，`definitionCn` 用 `；` 分隔义项。

## 搜索与分页规则

- 关键词会 trim 并转小写，匹配 `word` 的子串或 `definitionCn` 的子串。
- 关键词、首字母、收藏范围三个条件同时生效（AND）。
- 列表按字母序展示，不改变原始数据顺序。
- 每页 50 条，由 `lib/words.ts` 的 `PAGE_SIZE` 控制；当前数据不足 50 条，所以分页器不会出现。
- 筛选状态只保存在组件内存中，不写入 URL。

## 静态导出说明

[next.config.mjs](next.config.mjs) 已配置：

```js
output: 'export',
trailingSlash: true,
images: { unoptimized: true }
```

因此：

- 不存在 API Route、Server Action、middleware、ISR 或运行时后端。
- 每个词条对应 `out/word/<word>/index.html`，可直接访问和刷新。
- 图片如需使用，必须自行提供静态资源；没有 Next 图片优化服务。
- 所有筛选、分页、收藏与主题逻辑都在浏览器中完成。

## 部署到 Netlify

仓库内的 [netlify.toml](netlify.toml) 已包含构建配置：

```toml
[build]
  command = "npm run build"
  publish = "out"

[build.environment]
  NODE_VERSION = "20"
  NEXT_TELEMETRY_DISABLED = "1"

[[headers]]
  for = "/_next/static/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### 步骤

1. 将项目推送到 GitHub / GitLab / Bitbucket。
2. 在 Netlify 选择 **Add new site → Import an existing project**，选中仓库。
3. Base directory 留空（项目就在仓库根目录）；构建命令与发布目录会自动读取 `netlify.toml`，确认是 `npm run build` 和 `out`。
4. 触发首次部署。Netlify 会自动安装依赖并读取 Node 20。
5. 绑定自定义域名并开启 HTTPS（Netlify 默认提供）。

本项目不需要 Netlify Functions。若站点后台额外启用了 Next.js Runtime 且构建行为异常，可以跳过它（设置 `NETLIFY_NEXT_PLUGIN_SKIP=true`），发布目录仍然保持 `out`。

### 自动部署

当前 `main` 分支已关联 Netlify 生产站点：推送到 `main` 会自动触发构建与发布，也可以在 Netlify 后台手动触发 Deploy。

### 更新词条

修改 `data/words.json` 并推送到仓库后，Netlify 会自动重新构建；也可以在 Netlify 后台手动触发 **Deploys → Trigger deploy**。静态站点没有运行时数据库，数据变更必须经过一次构建。

## 本地验收

```bash
npm run typecheck
npm run build
npm run preview
```

构建成功的标志：

- `out/index.html`、`out/404.html` 存在。
- 每个词条都有 `out/word/<word>/index.html`；当前数据下为 10 个详情页。
- 终端输出中 `/word/[word]` 为 SSG，并列出所有词条路径。

在 `http://localhost:4173` 检查：

- 首页搜索“短暂”或“subtle”，列表正确过滤；搜索不存在的词显示空状态。
- 点击首字母 H 只显示 horizon；再次点击取消筛选。
- 星标收藏后刷新页面，收藏与数量仍然保留。
- 主题切换后刷新页面，主题保持不变。
- 从列表进入详情页，可看到全部字段，并可直接收藏 / 取消收藏。
- 直接访问 `/word/ephemeral/` 能打开；访问 `/word/notreal/` 返回 404。

## Netlify 部署验收清单

- [ ] 构建命令为 `npm run build`，发布目录为 `out`，Node 版本为 20。
- [ ] 部署日志无错误，没有生成 Functions。
- [ ] 线上首页 `/` 返回 200，样式与字体正常加载。
- [ ] 当前 10 个 `/word/<word>/` 详情页全部返回 200。
- [ ] 未知词条 `/word/notreal/` 与随机路径返回 404 页面。
- [ ] 直接刷新详情页 URL 不出现 404（静态文件托管正确）。
- [ ] `/_next/static/*` 资源返回 200，且带有长缓存响应头。
- [ ] 搜索（英文 / 中文）、A-Z 索引、组合筛选在线上正常。
- [ ] 收藏与主题在刷新后保持；无 console 报错。
- [ ] 390px 宽度下布局、搜索框、字母索引、详情页均可用。
- [ ] 修改 `data/words.json` 后重新部署，新词条详情页自动出现。

## 已知限制

- 筛选状态不写入 URL，刷新会重置为全部词条。
- 收藏保存在当前浏览器的 `localStorage`，换设备或换浏览器不会同步。
- 全部词条会随页面发送到浏览器做本地过滤；数据量明显增大时需评估首屏体积。
- 没有账号系统、评论、发音音频等额外功能。

## 维护

- 调整每页条数：修改 `lib/words.ts` 中的 `PAGE_SIZE`。
- 调整配色与字体：修改 `app/globals.css` 的主题变量与 `tailwind.config.ts`。
- 页面文案与 SEO：首页在 `app/page.tsx`，详情页 metadata 在 `app/word/[word]/page.tsx`。
