import { EmailModule } from '@/email/email.module'
import { PushModule } from '@/push/push.module'
import { Module } from '@nestjs/common'
import { NotificationService } from './notification.service'

@Module({
	imports: [EmailModule, PushModule],
	providers: [NotificationService],
	exports: [NotificationService]
})
export class NotificationModule {}
