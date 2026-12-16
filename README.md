# LeTianArt 单首页精简版

这是从 `mksaas` 项目的定制首页提取并裁剪出的单页站点，独立放在 `mksaas-1` 文件夹中。页面保留了原首页的品牌视觉、主视觉轮播、作品画廊、成就数据和工艺特色，移除了所有依赖数据库、环境变量、后端服务或外部链接的页面与组件。

- **仅一个页面入口**：`index.html`
- **零运行时依赖**：不需要 `pnpm install`，没有 `node_modules`
- **无外部请求**：图片、图标、样式、脚本和双语文案全部在本地
- **不需要数据库和 `.env`**：无登录、注册、支付、订阅、邮件、后台、博客、文档、AI 创作接口或 API 路由
- **保留的首页能力**：深色 / 浅色主题、英文 / 中文切换、主视觉图片轮播、作品大图预览、特色手风琴、移动端适配
- **可直接被 Vercel 构建**：已配置 `vercel.json` 与零依赖静态构建脚本，输出到 `dist/`

## 启动

### 方式一：双击批处理文件（推荐）

双击 `启动网站.bat`。它会用 Node.js 启动本地静态服务，并自动在浏览器打开 `http://127.0.0.1:4173`。如果端口被占用，会自动尝试后面的端口。

关闭该命令行窗口或在窗口中按 `Ctrl+C` 即可停止服务。

### 方式二：命令行

只需要本机已有 Node.js（建议 20 及以上），无需安装任何依赖：

```powershell
cd D:\test\mksaas-1
node server.mjs            # 仅启动服务：http://127.0.0.1:4173
node server.mjs --open     # 启动服务并打开浏览器
node server.mjs --port 5000
```

也可以使用 `npm start` / `npm run start:open`；这里调用的是零依赖的 `server.mjs`。

### 方式三：直接打开静态文件

直接双击 `index.html` 也可以离线浏览、切换主题和语言、使用画廊与手风琴，不需要启动任何服务。

## 部署到 Vercel

可以。该项目是纯静态站点，不需要 Vercel 运行 `server.mjs`，也不需要数据库或环境变量。`vercel.json` 已经把构建设置写死在仓库里：

- **Framework Preset**：Other（`vercel.json` 中显式指定）
- **Build Command**：`node scripts/build.mjs`
- **Output Directory**：`dist`
- **Install Command**：跳过（项目没有任何 npm 依赖）
- **Root Directory**：直接导入本仓库时保持默认；如果导入的是包含 `mksaas/` 和 `mksaas-1/` 的整个工作区，则填写 `mksaas-1`

在 Vercel 中导入 GitHub 仓库后直接部署即可，配置会从 `vercel.json` 读取，无需在控制台重复填写。也可以用 Vercel CLI 在项目根目录执行 `vercel build` / `vercel --prod`，或先在本地运行 `npm run build` 检查产物。

构建脚本只复制 `index.html`、`favicon.ico` 和 `assets/` 到 `dist/`；`server.mjs`、`scripts/`、`README.md`、参考截图与 `.git` 不会成为可访问的静态文件。`dist/` 和 `.vercel/` 已加入 `.gitignore`，不要提交构建产物。推送到 Git 远端后，Vercel 会在云端重新执行同一构建命令。

### 调整构建时长

`scripts/build.mjs` 默认在复制完静态文件后等待 **30 秒** 再结束构建，使 Vercel 构建日志和构建耗时包含这段等待。这不是页面运行时代码，不会影响网页加载速度。

可以在 Vercel 项目的 **Settings → Environment Variables** 中设置 `BUILD_DELAY_MS` 来调整，单位为毫秒：

- `BUILD_DELAY_MS=60000`：延长到约 60 秒
- `BUILD_DELAY_MS=0`：关闭等待
- 未设置时使用默认值 `30000`
- 最大会被限制为 10 分钟；本地快速构建可在 PowerShell 中先执行 `$env:BUILD_DELAY_MS=0` 再运行 `npm run build`

## 页面内容

| 区块 | 说明 |
| --- | --- |
| 顶部导航 | 品牌 Logo、页面内锚点（Features / Collection / Heritage）、主题切换、语言切换、移动端菜单 |
| Hero 主视觉 | 三张原首页背景图每 5 秒淡入轮播、标题、说明、两个页内跳转按钮、三张特色卡片 |
| Straw Art Collection | 8 件麦秆画作品，本地 WebP 图片；点击可看大图，关闭方式支持按钮、遮罩点击和 `Esc` |
| Our Achievements | 30+ / 5000+ / 10000+ 三组成就数据（沿用原首页文案） |
| Wheat Straw Painting Features | 四项工艺特色手风琴，始终展开一项，并同步右侧作品图 |
| 页脚 | 品牌署名、简短导航与版权年份 |

默认显示英文、深色主题，与原站默认设置一致；点击右上角按钮可切换为中文、浅色主题，选择会保存在浏览器本地。

## 与完整 mksaas 站点的差异

已移除的页面与功能：登录、注册、找回密码、Dashboard、Orders、Settings、Admin、AI 工具、博客、文档、定价/支付流程、Pricing 页、About、Contact、Waitlist、Roadmap、Changelog、法律条款页、API 路由、中间件鉴权、数据库、Stripe、Resend、Crisp 聊天、分析脚本。

首页中原本属于 SaaS 模板、且与麦秆画展示无关或依赖外部服务的区块也一并移除：客户 Logo 墙、Pricing 套餐、通用 FAQ、通用 Call-to-action（按钮只回到首页）、Testimonials（使用无关头像与模板评价）、Newsletter 订阅（依赖 Resend）、AI 工具集成图标墙、登录/注册按钮、外链社交图标、页脚大量失效链接。没有任何按钮或链接再指向已移除的页面。

## 目录结构

```text
mksaas-1/
├── index.html                 # 唯一页面入口
├── favicon.ico
├── server.mjs                 # 零依赖静态服务器
├── package.json               # 仅脚本与元数据，没有 dependencies
├── vercel.json                # Vercel 静态构建设置（Other / build / dist / headers）
├── .vercelignore              # 不上传 .git、.vercel、dist、node_modules
├── .gitignore                 # 忽略 dist/、.vercel/、node_modules/
├── 启动网站.bat               # Windows 一键启动
├── assets/
│   ├── css/styles.css         # 变量主题、布局、动效、响应式与无障碍样式
│   ├── js/app.js              # 本地双语字典与交互（无框架、无网络请求）
│   └── images/
│       ├── hero/              # 3 张轮播背景（WebP）
│       ├── gallery/           # 8 件作品（WebP）
│       ├── features/          # 工艺特色配图（WebP）
│       └── brand/             # 原 Logo（亮色 / 暗色）
├── scripts/
│   ├── build.mjs              # Vercel 零依赖静态构建：生成 dist/
│   └── check.mjs              # 资源、单页范围与 Vercel 配置自检
├── README.md
└── 屏幕截图 2026-12-16 145330.png  # 文件夹中原有的参考截图，未改动，也不被页面引用
```

## 维护提示

- **改文案**：编辑 `assets/js/app.js` 顶部的 `messages.en` / `messages.zh`，同时保持 `index.html` 中 `data-i18n` 的键名对应。页面无需 JavaScript 也能显示默认英文内容。
- **改主题颜色**：编辑 `assets/css/styles.css` 顶部的 `:root`（浅色）与 `html.dark`（深色）变量。
- **换图片**：替换 `assets/images` 下同名文件即可；作品名称和价格在 `index.html` 的作品卡片中修改。
- **新增页面？** 这是单首页交付物，路由策略是「只有 `/` 与本地资源可访问」。如果之后要扩展多页，需要重新加入路由与页面级导航。
- **自检**：运行 `npm run check`（即 `node scripts/check.mjs`），检查是否仍只有一个 HTML 入口、所有本地引用是否存在、是否误引入了外部 URL 或后端依赖，以及 Vercel 静态配置是否完整。
- **构建**：运行 `npm run build`，生成可直接部署的 `dist/`；Vercel 云端会执行同一条构建命令。

## 从原站迁移的资源

- 首页视觉与文案来源：`mksaas/src/app/[locale]/(marketing)/(home)/page.tsx` 及对应组件、`messages/en.json`、`messages/zh.json`。
- 原图来源：`mksaas/public/images/yingxiongqu1/`、`mksaas/public/images/wheate-straw/` 及 `mksaas/public/logo*.png`。
- 为减小体积，首页运行所需的原图已转换为 WebP 并适当缩放（例如 `qingming.jpg` 12.57 MB → `qingming.webp` 0.67 MB）；原始文件仍保留在 `mksaas` 中未改动。
- 原站依赖的 Next.js、React、next-intl、Tailwind CSS、Radix、Motion 等包不再需要，页面改用浏览器原生 HTML/CSS/JavaScript 呈现相同的首页信息与交互。
- 图标为内联的 Lucide SVG（ISC 许可），不加载图标字体或 CDN。
