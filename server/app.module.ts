import { APP_FILTER } from '@nestjs/core';
import { Module } from '@nestjs/common';
import { PlatformModule } from '@lark-apaas/fullstack-nestjs-core';

import { GlobalExceptionFilter } from './common/filters/exception.filter';
import { ViewModule } from './modules/view/view.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { OrdersModule } from './modules/orders/orders.module';
import { AdminModule } from './modules/admin/admin.module';
import { ConciergeModule } from './modules/concierge/concierge.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ContactModule } from './modules/contact/contact.module';

@Module({
  imports: [
    // 平台 Module，提供平台能力。
    // Vercel 部署没有妙搭网关注入 CSRF cookie/header，且不提供平台内网服务，
    // 因此关闭平台 CSRF 校验并关闭用不到的 MCP / 内网转发端点。
    PlatformModule.forRoot({
      enableCsrf: false,
      mcp: false,
    }),
    // ====== @route-section: business-modules START ======
    CatalogModule,
    OrdersModule,
    AdminModule,
    ConciergeModule,
    AnalyticsModule,
    ContactModule,
    // ====== @route-section: business-modules END ======

    // ⚠️ @route-order: last
    // ViewModule is the fallback route module, must be registered last.
    ViewModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
