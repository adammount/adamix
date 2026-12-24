import { MediaModule } from '@/media/media.module'
import { Module } from '@nestjs/common'
import { AdminUserService } from './admin-user.service'
import { AdminController } from './admin.controller'
import { ModerationService } from './moderation.service'

@Module({
	imports: [MediaModule],
	controllers: [AdminController],
	providers: [AdminUserService, ModerationService]
})
export class AdminModule {}
