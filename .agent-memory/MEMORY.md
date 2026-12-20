# Golden Stalk 项目记忆

## 数据库与行级权限（RLS）

- 顾客访客下单 / 查单 / 支付：Drizzle 事务内先执行 `select set_config('app.guest_email', <email>, true)`，`shop_order` 与子表按 `customer_email = current_setting('app.guest_email', true)` 限定可见行；必须在同一事务里完成写入与 `RETURNING`/回查，脱离事务会因会话参数失效。
- 访客下单会扣减 `product.stock`，商品表除 `anon SELECT` 外需要 `anon UPDATE` 策略，否则 `42501`。
- 后台管理员是独立账号会话（`admin_session.token_hash` + `X-App-Auth-Token`），不是平台角色；所有后台读写包在事务内执行 `set_config('app.store_admin', 'true', true)`，依赖各表的 `app.store_admin` anon 策略。
- 订单相关子表（`order_item` / `payment` / `shipment` / `order_event`）的访客与后台策略通过 `EXISTS (SELECT 1 FROM shop_order ...)` 校验，修改订单表策略时要同步核对子表策略。

## 流量埋点与联系留言

- 匿名埋点写入：`analytics_visitor` 用普通 INSERT + 应用层捕获 `23505` 去重（anon 下 `ON CONFLICT DO NOTHING` 会触发 `42501`）；`analytics_event` / `source_survey` / `contact_message` 只有 anon INSERT，无 anon SELECT；管理端通过 `app.store_admin` 事务读取/更新/删除。
- 事件类型、来源渠道、设备类型、问卷来源、联系主题与留言状态统一在 `shared/api.interface.ts` 定义；前台统一调用 `client/src/lib/analytics.ts` 的 `trackEvent`，首次来源问卷只在浏览页展示一次（localStorage `gs_source_survey_seen_v1`），且非模态不遮挡主操作。
- 后台流量按 Asia/Shanghai 自然日聚合，实时活跃为近 30 分钟去重 `visitorId`；看板 `hasDemoData` 为 true 时页面标注“含示例历史流量”，真实访问会继续写入同一套统计。
