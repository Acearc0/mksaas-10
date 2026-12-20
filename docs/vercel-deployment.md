# Golden Stalk · Vercel 部署说明

本项目原本是「妙搭 / 飞书」的 NestJS + React 全栈模板。本次改造后：

- **前端**：Vite 构建为纯静态站点，输出在 `dist/client`，由 Vercel CDN 提供。
- **后端**：NestJS API 打包为单个 Vercel Serverless Function（`api/index.js`），承接同源的 `/api/*`。
- **数据库**：标准 PostgreSQL（建议 Vercel Postgres / Neon、Supabase），连接串为 `DATABASE_URL`。
- 不再依赖妙搭网关、平台统计脚本、平台对象存储或平台字体 CDN。

## 1. 一键部署

```bash
npm i -g vercel
vercel                 # 首次会创建/关联 Vercel 项目
vercel --prod          # 生产部署
```

也可以把本目录推到 Git 仓库，在 Vercel 控制台 **Add New → Project → Import**。构建参数均已写在 [vercel.json](../vercel.json)：

| 设置 | 值 |
| --- | --- |
| Framework Preset | 其它（`framework: null`） |
| Build Command | `npm run build:vercel` |
| Output Directory | `dist/client` |
| Install Command | `npm ci --registry=https://registry.npmjs.org/`（已写入 vercel.json） |
| Node.js Version | 22.x（`package.json` 的 `engines.node`） |

> Vercel 控制台里不需要再设置 Install Command（vercel.json 已指定）。`npm ci` 可保证安装与 lockfile 完全一致。

## 2. 准备数据库（只需一次）

需要先准备一个空 PostgreSQL 数据库，推荐 **Neon / Vercel Postgres** 或 Supabase，复制它的连接串（含 `sslmode=require`）。

在本地（已安装 Node.js 22）执行：

```powershell
cd D:\test\neww
npm ci
$env:DATABASE_URL = "postgresql://user:password@host/dbname?sslmode=require"
$env:ADMIN_PASSWORD = "请改成你自己的强密码"     # 可选：不设则不创建管理员
npm run db:init
```

`db:init` 会：

1. 建 12 张业务表、索引与约束（`db/schema.sql`，来自原项目数据库导出）；
2. 写入 10 件在售作品（`db/seed.sql`，图片路径改为本地 `/artworks/*.jpg`）；
3. 创建数据层需要的 `anon_`、`authenticated_`、`service_role_` 三个 NOLOGIN 角色并授予表权限
   （平台数据访问层会在事务里 `SET LOCAL ROLE anon_`；普通 PostgreSQL 没有这些角色就会报 `42501 permission denied`）；
4. 如果设置了 `ADMIN_PASSWORD`，创建/更新管理员 `admin@goldenstalk.art`（可用 `ADMIN_EMAIL` / `ADMIN_NAME` 覆盖）。

脚本可重复执行：已有表时跳过 schema/seed，只重新确保角色授权。

- 已有数据库的用户也可以直接运行 `db:init`（它不会删除任何已有数据）。
- 以后忘记后台密码时重置：
  ```powershell
  $env:DATABASE_URL = "postgresql://..."
  npm run admin:set-password -- admin@goldenstalk.art "新的强密码"
  ```
- 如果数据库服务商不允许 `CREATE ROLE`，请让有权限的账号手工创建上述三个角色，然后重新执行 `db:init`（或手工执行脚本中 `ensureRuntimeRoleGrants()` 的 GRANT 语句）。

### Vercel 环境变量

在 Vercel 项目 **Settings → Environment Variables** 添加（Production / Preview 都加）：

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 是 | PostgreSQL 连接串，含 `?sslmode=require` |
| `CONCIERGE_API_URL` | 否 | AI 客服上游地址；不设时使用内置知识库 |
| `CONCIERGE_API_KEY` | 否 | AI 客服上游 Key |
| `CONCIERGE_MODEL` | 否 | 上游模型名 |

说明：

- 代码会把 `DATABASE_URL` 自动映射到平台数据层读取的 `SUDA_DATABASE_URL`，无需额外配置。
- 无需配置任何妙搭 / 飞书环境变量；`server/bootstrap.ts` 会为平台 HTTP 客户端填一个不可路由的占位域名，让 Nest 能正常启动。
- Serverless 环境建议使用**带连接池的连接串**（如 Neon Pooled connection string）；平台数据层每个函数实例默认最多 7 条连接。如果连接池报 prepared statement 相关错误，可改用该数据库的直连串（`sslmode=require`）。
- 初始化脚本用的 `ADMIN_PASSWORD` **不需要**配到 Vercel。

## 3. 本次改造清单

### 3.1 平台水印与外部 Logo（源码级移除）

旧版在 `client/src/index.tsx` 使用 `@lark-apaas/client-toolkit` 的 `AppContainer`。它会在页面右下角渲染「妙搭生成 / 豆包」水印，并从 `lf3-static.bytednsdoc.com` 加载 Logo；同时会触发平台 `useAppInfo` 请求、上报 Tea / Slardar。

- 新增 [AppProviders.tsx](../client/src/components/AppProviders.tsx)：只保留业务需要的 `QueryProvider` 和 antd `ConfigProvider` 主题（token 与原 AppContainer 一致），**不再渲染 Watermark**，也不执行平台埋点 / 平台请求。
- 新增 [AppErrorFallback.tsx](../client/src/components/AppErrorFallback.tsx)：替换会从 `bytednsdoc.com` 加载错误插图的 `ErrorRender`。
- [index.tsx](../client/src/index.tsx) 改用本地 Provider 与本地错误兜底页。
- 没有直接修改 `node_modules`，下次 `npm ci` 后效果保持不变。

### 3.2 通过 vite.config.ts 清理外部统计脚本

[vite.config.ts](../vite.config.ts) 新增两个 `enforce: 'post'` 的 `transformIndexHtml` 插件（dev 与 build 都会执行）：

- `stripExternalPlatformTags`：删除妙搭 Vite preset 注入的飞书 / 字节统计脚本，包括
  - `lf3-short.ibytedapm.com/slardar/.../browser.cn.js`（Slardar）
  - `sf3-scmcdn-cn.feishucdn.com/.../performance.iife.js`
  - `lf3-cdn-tos.bytescm.com/.../collect.js`（Tea）
  - 装着 `KSlardarWeb` / `__slardarErrBuf` 的内联脚本
  - 以及所有指向 `http(s)` 的外部 `<script>` / `<link>`
- `staticVercelIndexHtml`：把 HBS 平台模板（`{{appId}}`、`{{{__platform__}}}` 等）、平台 meta 去掉，
  把标题改为 `Golden Stalk — The Art of Straw`、`lang="en"`，补上本地 favicon 与 description；
  如果发现残留占位符会直接让构建失败，防止回归。

### 3.3 字体本地托管

- [client/src/index.css](../client/src/index.css) 首行的 `https://miaoda.feishu.cn/fonts/css2?...` 改为 `@import './styles/fonts.css';`
- 新增 [fonts.css](../client/src/styles/fonts.css)，声明 9 个本地 `@font-face`：
  Fraunces 400/500/600、DM Sans 400/500/600/700、IBM Plex Mono 400/500。
- 字体文件在 [client/public/fonts](../client/public/fonts)（`.woff2`）。
- 中文使用系统字体回退（原镜像的 Noto Sans SC `.ttf` 在浏览器里会报 `invalid sfntVersion`，未继续使用）。

### 3.4 图片本地化（Vercel 上原来会 404）

原作品图与场景图都是平台路径 `/spark/app/.../storage/object/...`，脱离妙搭后无法访问。

- 16 张图片已下载到 `client/public/images`（6 张）与 `client/public/artworks`（10 张）。
- [store-constants.ts](../client/src/lib/store-constants.ts) 与 [studio-data.ts](../client/src/lib/studio-data.ts) 中的图片地址改为 `/images/*.jpg`、`/artworks/*.jpg`。
- `db/seed.sql` 里 10 件商品的 `image_url` 也已改为 `/artworks/<slug>.jpg`。

### 3.5 Vercel 全栈适配

- [server/bootstrap.ts](../server/bootstrap.ts)：从 `main.ts` 抽出的 `createGoldenStalkApp()`（供长驻服务和 Serverless 共用）。
  - 提供独立部署默认值：`DATABASE_URL` → `SUDA_DATABASE_URL`；`FORCE_AUTHN_*` 占位值。
- [server/app.module.ts](../server/app.module.ts)：
  - `PlatformModule.forRoot({ enableCsrf: false, mcp: false })`。
    Vercel 没有妙搭网关注入 CSRF cookie/header；本应用自身不使用 cookie 鉴权（管理员用 `X-App-Auth-Token`），关闭平台 CSRF 后 API 才能正常响应。
  - 关闭用不到的 MCP 端点。
- [api/index.js](../api/index.js)：Vercel Serverless Function 入口。在热实例内复用同一个 Nest 应用；静态 `require('../dist/server/bootstrap.js')` 便于 Vercel 文件追踪；冷启动失败会在下一次请求重试。
- [vercel.json](../vercel.json)：
  - `buildCommand: npm run build:vercel`、`outputDirectory: dist/client`；
  - `rewrites`：`/api/:path*` → `/api/index.js`；其他无文件路径 → `/index.html`（SPA 深链刷新可用）；
  - hashed `/assets/*` 与 `/fonts/*` 设置 `immutable` 长缓存；
  - `functions`：给 API 函数包含 `dist/**`，`maxDuration: 30`。
- [scripts/vercel-build.mjs](../scripts/vercel-build.mjs)：跨平台构建脚本，不依赖 bash / 妙搭 CLI。
  - Vite 生产构建 + Nest/SWC 构建；把 Vite 嵌套生成的 `dist/client/client/index.html` 移到 `dist/client/index.html`；移除 `.map`；检查 HTML 没有平台外链或历史占位符。
- `package.json`：新增 `build:vercel`、`db:init`、`admin:set-password`；移除平台 `postinstall`（`fullstack-cli action-plugin init`）；`engines.node` 设为 `22.x`；`prepare` 改为跨平台的 `scripts/prepare.mjs`（原 `chmod ... 2>/dev/null; ... || true` 在 Windows 的 cmd 下会让 `npm ci` 失败）。
- `package-lock.json`：合并 new 中已补齐可选依赖的版本（原 lock 缺少 `@oxc-parser/binding-linux-arm-musleabihf@0.158.0`，Linux 上 `npm ci` 会报 out-of-sync）；并在全新 `npm ci` 后复跑构建与类型检查通过。
- 数据库初始化：`db/schema.sql`、`db/seed.sql`、`scripts/db-init.mjs`、`scripts/set-admin-password.mjs`。

## 4. 本地验证（Vercel 行为模拟）

本次没有真实的 Vercel 帐号做线上部署，已用与 Vercel 相同的构建产物与同源重写规则在本地完整验证：

1. `npm run build:vercel` 成功，输出 `dist/client`（静态）与 `dist/server`（Nest 产物）。
2. `npm run type:check:client` 与 `npm run type:check:server` 均为 0 错误。
3. 用本地 HTTP 服务模拟 Vercel：静态目录 `dist/client` + SPA 回退 + `/api/*` → `api/index.js`（保留原始 URL），访问 `http://127.0.0.1:3107`。
4. Chrome DevTools（Edge 隔离会话，1440×900）实测首页：
   - 28 个网络请求全部同源；`performance.getEntriesByType('resource')` 外部资源为 `[]`；
   - 无任何 console error；
   - 无 `[data-custom-element*="watermark"]`，页面正文没有「妙搭生成 / 豆包」；
   - 字体状态 loaded：Fraunces 500、DM Sans 400/500、IBM Plex Mono 400/500；
   - 截图：[首页桌面](./vercel-verify/01-home-desktop.png)、[首页移动端（504 宽，浏览器最小窗口宽度）](./vercel-verify/02-home-mobile.png)。
5. `/shop`、`/shop/crane-at-dawn` 直接打开与刷新正常，图片与 API 均为 200，无外部请求；截图：[商品页](./vercel-verify/03-product-desktop.png)。
6. 在一个**全新空数据库**上执行 `npm run db:init`（含 ADMIN_PASSWORD）→ 10 件商品、表、角色授权就绪；Nest API 商品列表 200、管理员登录 200、`/api/admin/overview` 200。
7. 用该新库通过浏览器 UI 登录后台 → 概览、商品管理、流量看板均正常，页面无外部请求、无 console error；截图：[后台概览](./vercel-verify/04-admin-overview.png)、[商品管理](./vercel-verify/05-admin-products.png)。
8. 用 `@vercel/nft` 预演 Vercel 文件追踪：从 `api/index.js` 可追踪到 `dist/server/bootstrap.js`、全部 38 个服务端文件、`dist/shared` 与全部依赖，总计约 33.7MB，没有缺失文件（远低于 Vercel 函数体积上限）。
9. 另用开发模式 Vite dev HTML 检查：同样没有 ibytedapm / bytescm / feishucdn / Slardar 脚本。

### 已知取舍

- Vercel 上的 API 函数首次请求需要冷启动 Nest（数百毫秒到数秒）；函数实例复用后正常。
- 数据库若长期无访问会休眠（Neon 免费版），首次请求可能慢一点。
- ~1.2MB 的 ECharts 管理分析页 chunk 较大，Vite 会给出 >500kB 警告，不影响构建。
- 未在真实 Vercel 上部署（需要用户自己的 Vercel 帐号与数据库）；如果首次部署遇到平台侧的域名/路由问题，请查 Vercel Build Logs 与 Functions Logs。
