# Golden Stalk · 非遗麦秆画独立站

面向海外收藏者的中国麦秆画（Mai Gan Hua）非遗文化电商独立站：品牌首页、作品系列、工艺故事、上墙预览、Straw Studio、购物车、结算与订单追踪，以及中文运营后台（订单 / 商品 / 留言 / 流量看板）。

![Golden Stalk 首页](./docs/vercel-verify/01-home-desktop.png)

## 技术栈

- **前端**：React 19 + Vite 8 + TypeScript + Tailwind CSS + React Router + React Query
- **后端**：NestJS + PostgreSQL + Drizzle ORM（Drizzle 访问层来自 `@lark-apaas/fullstack-nestjs-core`）
- **部署**：Vercel 静态站点 + 单个 Node.js Serverless Function（`/api/*`）

## Vercel 一键部署

```bash
npm i -g vercel
vercel
vercel --prod
```

构建与路由已全部写在 [vercel.json](./vercel.json) 中：

- Build Command：`npm run build:vercel`
- Output Directory：`dist/client`
- `/api/*` → `api/index.js`（NestJS Serverless Function）
- 其余无文件路径 → `/index.html`（SPA 深链回退）

### 1. 初始化数据库

需要一个空 PostgreSQL 数据库（推荐 Neon / Vercel Postgres 或 Supabase）：

```powershell
npm ci
$env:DATABASE_URL = "postgresql://user:password@host/dbname?sslmode=require"
$env:ADMIN_PASSWORD = "你的后台强密码"
npm run db:init
```

`db:init` 会建表、写入 10 件商品，并创建管理员 `admin@goldenstalk.art`（可用 `ADMIN_EMAIL` 覆盖）。
**完整部署步骤、环境变量、故障排查请看 [docs/vercel-deployment.md](./docs/vercel-deployment.md)。**

### 2. Vercel 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | 是 | PostgreSQL 连接串（含 `sslmode=require`） |
| `CONCIERGE_API_URL` / `CONCIERGE_API_KEY` / `CONCIERGE_MODEL` | 否 | AI 客服上游；未配置时使用本地知识库 |

### 3. 管理后台

- 地址：`/admin/login`
- 初始账号：`admin@goldenstalk.art`（密码由 `db:init` 时设置的 `ADMIN_PASSWORD` 决定）
- 忘记密码：`npm run admin:set-password -- admin@goldenstalk.art "新密码"`

## 本次 Vercel 化改造要点

- **移除平台水印与外部 Logo**：用本地 [AppProviders](./client/src/components/AppProviders.tsx) 取代平台 `AppContainer`（保留 React Query / antd 主题），页面不再渲染「妙搭生成 / 豆包」水印，也不加载 `bytednsdoc.com` 的 Logo 与错误插图。
- **通过 [vite.config.ts](./vite.config.ts) 移除飞书 / 字节外部统计脚本**：Slardar、Tea、performance 及内联监控脚本在 dev 与 build 的 HTML 中均被剥离。
- **字体本地托管**：`miaoda.feishu.cn` 的字体 CSS 改为本地 [fonts.css](./client/src/styles/fonts.css) 与 `client/public/fonts` 下的 9 个 woff2 文件。
- **图片本地化**：原平台对象存储的 16 张作品图 / 场景图已下载到 `client/public/artworks` 与 `client/public/images`。
- **Vercel Serverless API**：[api/index.js](./api/index.js) + [server/bootstrap.ts](./server/bootstrap.ts)；关闭平台 CSRF / MCP，支持 `DATABASE_URL`。
- **数据库初始化**：[db/schema.sql](./db/schema.sql)、[db/seed.sql](./db/seed.sql)、[scripts/db-init.mjs](./scripts/db-init.mjs)。

## 本地命令

| 命令 | 说明 |
| --- | --- |
| `npm ci` | 安装依赖（已验证可在全新环境还原） |
| `npm run build:vercel` | 生产构建（Vercel 使用） |
| `npm run type:check:client` / `type:check:server` | 类型检查 |
| `npm run db:init` | 初始化 / 补齐数据库 |
| `npm run admin:set-password -- <email> <password>` | 设置后台管理员密码 |

## 验证

构建、类型检查、Vercel 同源重写模拟浏览器测试（无外部请求 / 无水印 / 字体 loaded / 无 console error）以及全新数据库初始化测试均已通过。截图位于 [docs/vercel-verify](./docs/vercel-verify)。

> 说明：真实 Vercel 部署需要你自己的 Vercel 账号与数据库连接串；仓库中不包含任何密钥。
