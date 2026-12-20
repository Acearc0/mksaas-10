# Golden Stalk — 非遗麦秆画独立站

## 应用概览

面向海外英语用户的麦秆画（Mai Gan Hua）非遗文化电商独立站。前台全英文，包含品牌首页、文化遗产、商品系列、商品详情与上墙预览、Straw Studio 文生图演示、购物车、结算支付、订单追踪与 AI 客服；后台 `/admin` 为中文运营台，支持管理员登录、订单/支付/发货状态流转与商品库存管理。

- 数据库：应用 PostgreSQL，核心表 `product`、`shop_order`、`order_item`、`payment`、`shipment`、`order_event`、`admin_user`、`admin_session`。
- 支付：站内测试支付（卡号仅校验并记录品牌/后四位，不落完整卡号，不产生真实扣款）；订单、支付、发货状态全链路落库。
- 后台鉴权：独立管理员账号 + 服务端 session token（`X-App-Auth-Token: Bearer <token>`）；初始管理员 `admin@goldenstalk.art`。
- 外部接入位：AI 客服在 `server/modules/concierge/concierge.service.ts` 读取 `CONCIERGE_API_URL` / `CONCIERGE_API_KEY` / `CONCIERGE_MODEL`，未配置时用本地知识库；文生图演示在 `client/src/lib/studio-provider.ts` 的 `generateStrawPreview`，替换该函数即可接入真实 API/SDK。
- 订单履约：前台下单 → 测试支付 → 后台备货 → 发货（承运商 + 运单号） → 签收，状态与 `order_event` 时间线串联；`shop_order` 访客查询与支付由 RLS + `app.guest_email` 会话参数限定，后台数据操作要求管理员会话并在事务内设置 `app.store_admin`。
- 流量看板：`analytics_event` / `analytics_visitor` / `source_survey` 三张表，匿名埋点经 `/api/analytics/events` 与 `/api/analytics/source-survey` 写入（仅 INSERT，无匿名 SELECT）；前台 `client/src/lib/analytics.ts` 负责 visitor/session/首次来源归因，`AnalyticsTracker` 跟踪每次路由浏览，首次进入浏览页由 `SourceSurveyPrompt` 非模态询问一次（localStorage 标记，不重复打扰）；后台 `/admin/analytics` 支持 7/14/28/90 天趋势与对比、实时 30 分钟、来源/国家/设备/自述来源排行、转化漏斗、Top pages 与商品表现。
- 联系留言：`contact_message` 表；`/contact` 公开展示邮箱 `hello@goldenstalk.art` 并提供英文留言表单，提交至 `/api/contact`（匿名仅 INSERT + IP 频控）；后台 `/admin/messages` 支持状态/关键词筛选、查看客户邮箱与留言、修改状态/内部备注与删除。
- 路由：`/` 首页、`/shop` 系列、`/shop/:slug` 详情、`/heritage` 工艺文化、`/studio` 文生图、`/cart` 购物车、`/checkout` 结算、`/order/:orderNumber` 订单追踪、`/contact` 联系留言；`/admin/login` 登录、`/admin` 概览、`/admin/analytics` 流量看板、`/admin/orders`、`/admin/orders/:orderNumber`、`/admin/products`、`/admin/messages` 留言管理。

## 设计规范

### 场景约束
- 产品定位：为喜爱东方工艺与当代家居的海外藏家、设计爱好者提供一个安静而可触摸的线上麦秆画艺廊——像黄昏时走进一间暖灯照着的私人展厅，而不是又一个泛化的 Shopify 店铺。
- 应用类型：前台为「展示型品牌站 + 消费类商店」混合，后台为业务工具；判定理由：前台以作品、品牌叙事与收藏体验为主，同时承载完整购买链路；后台以高密度状态与操作效率为主。
- 使用者与场合：前台是英语母语的海外消费者，在桌面或手机上浏览、比较、预览上墙效果并下单；后台是店主/运营，使用中文在桌面端处理订单、发货与库存。前台界面文案只用英文，后台只用中文。
- 视觉主角：作品图像及其天然麦秆肌理；首屏是暗色展厅墙面上的大幅作品。
- 信息密度：前台中低、留白充足、以图与叙事节奏推进；后台高密度、紧凑表格与清晰状态。
- 导航结构：前台使用轻量顶栏（品牌字标 + Shop / The Craft / Straw Studio + Cart + 后台入口）+ 页脚；后台使用深色左侧栏。选择理由：前台需要持续浏览与购物车触达但不打断画廊沉浸感；后台多模块并列需要稳定全局导航。
- 首屏脑暴：先看到暗色展厅中的展品与品牌主张，接着被引导进入精选系列或工艺故事；候选 A GildedWall（全幅作品大图叠文字）、B AtelierSplit（左文右图对分）、C GalleryWalk（暗色展厅首屏 + 暖纸展厅章节）。A 大图会与文字争夺焦点；B 更像普通电商首屏；C 能同时承载画廊氛围与叙事展开，选定 C。
- 设计语域与色系：语域五种：暮色麦田（暗色展厅墙面 + 暖纸章节交替、大图与展签）、金穗展厅（浅色纸面、细金线分隔）、麦秆手作台（木色桌面、拼贴块面）、竹帘画廊（竖向格栅与留白）、暖砂纸本（低对比纸本编辑感）；去掉金穗展厅/暖砂纸本（过于接近默认浅色卡片站），保留暮色麦田、麦秆手作台、竹帘画廊。色系五种：麦金与墨、陶土与稻黄、苔绿与象牙、烟褐与蜜色、苇青与米白；去掉麦金与墨（深藏蓝/黑金套路）、烟褐与蜜色（与暗墙融合后层次弱），保留陶土与稻黄、苔绿与象牙、苇青与米白。
- 选案记录：`{"kind":"layout-draw-v1","draw":"register","surface":"/","seed":"8cdf16360209375da6210c5f37594ac0","seedSource":"env","eligible":["暖砂纸本","暮色麦田","竹帘画廊","金穗展厅","麦秆手作台"],"choice":"暮色麦田"}`；`{"kind":"layout-draw-v1","draw":"palette","surface":"/","seed":"8cdf16360209375da6210c5f37594ac0","seedSource":"env","eligible":["烟褐与蜜色","苇青与米白","苔绿与象牙","陶土与稻黄","麦金与墨"],"choice":"陶土与稻黄"}`；`{"kind":"layout-draw-v1","draw":"layout","surface":"/","seed":"8cdf16360209375da6210c5f37594ac0","seedSource":"env","eligible":["AtelierSplit","GalleryWalk","GildedWall"],"choice":"GalleryWalk"}`。
- 工作面板：后台侧栏（概览 / 订单 / 商品），职责为模块切换与返回店铺，初始展开；前台上墙预览的工具条属于商品详情内的操作面板，随区块出现。
- 用户风格原话：无。
- 应用身份：不展示平台应用名与平台 Logo；前台使用自建店铺品牌「GOLDEN STALK」字标（业务主体），后台使用「Golden Stalk Atelier」管理台标题；界面任何位置不出现平台署名。

### 视觉方向：暮色麦田
- 配色取舍：抽中「陶土与稻黄」；暖羊皮纸底 `hsl(38 42% 94%)` + 深咖啡正文 `hsl(22 25% 14%)` + 陶土红主色 `hsl(14 52% 36%)` + 稻金强调 `hsl(39 58% 58%)` + 深褐展厅墙面 `hsl(24 25% 13%)`。取色来自麦秆、晒场、陶罐与暮色下的展墙。
- 设计承诺：首屏最大表面为深褐展厅墙面 `hsl(24 25% 13%)`，占首屏约 82vh（桌面与手机均为暗墙 + 右侧展品，手机端暗色块不超过首屏一半以上且 CTA 留在首屏内）；主标题使用 Fraunces 衬线、clamp(3rem, 7vw, 6.75rem)、字重 500、行高 0.95、字距 -0.03em；正文 DM Sans 16px；独特设计为「Edition Plaque 展签 + 麦秆嵌线」：每件作品下方/图上叠放博物馆式小展签（编号、尺寸、版数），区块交界用 4px 麦秆纤维嵌线 `.straw-rule`，贯穿首页、商品卡与详情页；吸引注意的颜色是稻金 `hsl(39 58% 58%)`，只用于展签细线、眉题、悬停下划线与主按钮焦点细节，其余颜色做支撑。
- 对照检查：换一个同类需求会原样再写的项——通用「大图 + 按钮」hero、白色卡片网格、蓝金配色；改成了暗色展厅 + 博物馆展签 + 暖纸章节交替、陶土/稻金配色与麦秆纤维嵌线。
- 实际首屏自查：桌面 1440×900 与移动端 390×844 截图核对完成——最大表面为深褐展厅墙 `hsl(24 25% 13%)`（桌面约 82vh，移动端随内容约 70% 首屏且 CTA 在首屏内）；主标题为 Fraunces 500（移动端 clamp 到 2.5rem，桌面 6.75rem）；EditionPlaque 展签位于首屏右下与作品卡浮层；稻金强调色用于眉题细线、展签编号线与主按钮焦点；暗墙与暖纸章节通过 `.straw-rule` 衔接。后台概览/订单/商品与登录页采用同一色板，后台已核对 1440 桌面截图。

| 项 | 取值 | 用途 | 出处 |
|---|---|---|---|
| 背景 | hsl(38 42% 94%) | 前台暖纸底色 | 晒场纸本 |
| 展厅深面 | hsl(24 25% 13%) | 首屏、工艺暗色章节、页脚 | 暮色展墙 |
| 正文 | hsl(22 25% 14%) | 标题与正文 | 烘焙麦秆 |
| 主色 | hsl(14 52% 36%) | 主按钮、选中、链接 hover | 陶土花器 |
| 强调色 | hsl(39 58% 58%) | 展签线、眉题、焦点细节 | 成熟麦秆 |
| 卡片 | hsl(40 44% 97%) | 后台卡片、前台浮层 | 纸本 |
| 边框 | hsl(32 20% 80%) | 分隔线、输入框 | 亚麻布边 |
| 语义色 | 待付款 hsl(34 72% 42%) / 已付待发 hsl(205 45% 38%) / 运输中 hsl(14 52% 40%) / 完成 hsl(140 30% 34%) / 失败 hsl(4 58% 46%) | 状态标签与提示 | 陶/靛/陶土/苔 |
| 字体 | 标题 Fraunces / 正文 DM Sans / 数字与编号 IBM Plex Mono | 展签与后台数字 | 画廊展签 |
| 圆角 | 10px（--radius 0.625rem） | 卡片、按钮、输入框 | 画框内角 |
| 阴影 | 卡片不用重阴影，仅浮层和上墙画框用暖色柔影 | | |
| 图标线宽 | 1.75px | 全应用统一 | |
| 字号阶梯 | 前台 12 / 14 / 16 / 18 / 28 / 44 / 72+；后台 12 / 13 / 14 / 18 / 24 | | |
| 点睛样式 | `.straw-rule` 麦秆嵌线 + `EditionPlaque` 展签组件 + `.gallery-vignette` 暗墙柔光 | 只属于麦秆画艺廊的细节 | |
| 动效 | 入场：hero 标题/展签 stagger rise 0.5s；页面切换：路由内容淡入 + 轻微上移；悬停与选中：卡片上浮 + 画作微放大 + 边框转主色，并遵守 prefers-reduced-motion | | |
| 配图风格 | 写实编辑摄影 + 麦秆镶嵌细纤维质感；暖金/陶土/深褐与色板一致；产品 4:5 竖版、场景 16:9、工艺 4:3 | | |

### 间距
- 前台页面容器：`mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12`；区块垂直间距 `py-16 sm:py-24 lg:py-28`；并列卡片/区块间距统一 `gap-6 lg:gap-8`；卡片内边距统一 `p-5 sm:p-6`；父容器已有内边距时子容器不再叠加；内容不贴容器边缘。
- 后台：容器 `px-5 py-6 lg:px-8`，卡片 `p-5`，表格页区块 `space-y-5`。

### 页面实现约束
- 全部颜色、字体、圆角、状态色只用 `tailwind-theme.css` 的变量与 `@theme inline` 映射出的工具类（如 `bg-gallery`、`text-wheat`、`bg-status-*`），禁止写死 hex 或 Tailwind 预设色；个别画框材质色可用 CSS class 定义在 `index.css`。
- 不改 `tailwind-theme.css` 与 `index.css` 的点睛样式；金额、日期、订单号、版数加 `.tnum`；大标题用 `.font-display`。
- 悬停规则：前台作品卡、商品卡悬停同时变化画框阴影、图片轻微缩放与标题颜色；后台表格行悬停只加深底色不上浮；后台按钮/导航选中用主色浅底或左侧金线。
- 所有交互必须真实可用：按钮有 handler，表单按 shared 契约提交；加载态用 `Skeleton` 拼出同构占位，错误态可重试，空态说明原因并给入口；操作反馈结合按钮态、行内状态与 sonner toast。
- 文案：前台只写英文、面向海外消费者；后台只写中文、面向店主。界面不解释数据存哪、不写演示/测试用途说明（支付测试模式提示与订单示例标记除外）。
- 图片：生成图路径原样引用；使用 `@/components/ui/image` 或原生 img（站内 runtime 路径）；所有图片必须有有意义 alt；不引用外链。
- 响应式：375px 无横向滚动；后台侧栏在移动端收起为顶部抽屉/横向滚动 tabs。
- 流量看板图表：ECharts 选项必须显式标注 `EChartsOption`，折线与实时分钟图高度 ≥300px，当前周期实线 `#8c422c`、上一周期虚线 `#d2a756`（仅图表允许 hex）；Top pages 与商品表现表使用 antd Table 全宽展示；示例历史流量只在页面标题区标注"含示例历史流量"。

### 配图清单
- 首页 Hero：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleutdylqjq_ve_miaoda`
- 工艺手作：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuunwqieo_ve_miaoda`
- 麦秆肌理：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuxxwjaaq_ve_miaoda`
- 客厅场景：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleurpu5mco_ve_miaoda`
- 餐厅场景：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuolhgmdg_ve_miaoda`
- 书房场景：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuou4pcfg_ve_miaoda`
- 作品 Crane at Dawn：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleupmoz4li_ve_miaoda`
- 作品 Tiger in Tall Grass：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleumk6dueg_ve_miaoda`
- 作品 Peony in Full Bloom：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuuimakeo_ve_miaoda`
- 作品 Heron & Moon：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleum5ojafg_ve_miaoda`
- 作品 Koi & Lotus：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleukpzjogi_ve_miaoda`
- 作品 Mountain Mist No. 3：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleump5r6gi_ve_miaoda`
- 作品 Bamboo & Sparrow：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuqimikdq_ve_miaoda`
- 作品 Crimson Dragon：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleulhzxabg_ve_miaoda`
- 作品 Persimmon Branch：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleuqvqskjq_ve_miaoda`
- 作品 Harvest Moon：`/spark/app/app_17m7rexcwrg/runtime/api/v1/storage/object/bucket_aadlevcsbrggy_static/static%2Faadleunk4nwgo_ve_miaoda`
