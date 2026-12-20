import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminAuthGuard } from './admin-auth.guard';
import { AnalyticsModule } from '../analytics/analytics.module';
import { ContactModule } from '../contact/contact.module';

@Module({
  imports: [AnalyticsModule, ContactModule],
  controllers: [AdminController],
  providers: [AdminService, AdminAuthGuard],
  exports: [AdminService],
})
export class AdminModule {}
