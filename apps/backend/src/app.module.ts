import { ScheduleModule } from '@nestjs/schedule'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'
import { GoogleRecaptchaModule } from '@nestlab/google-recaptcha'
import { AdminModule } from './admin/admin.module'
import { AuthModule } from './auth/auth.module'
import { getGoogleRecaptchaConfig } from './config/google-recaptcha.config'
import { CategoryModule } from './category/category.module'
import { ChannelModule } from './channel/channel.module'
import { FeedbackModule } from './feedback/feedback.module'
import { MediaModule } from './media/media.module'
import { PlaylistModule } from './playlist/playlist.module'
import { PrismaModule } from './prisma/prisma.module'
import { PushModule } from './push/push.module'
import { ReportModule } from './report/report.module'
import { SettingsModule } from './settings/settings.module'
import { UserModule } from './user/user.module'
import { VideoModule } from './video/video.module'
import { WatchHistoryModule } from './watch-history/watch-history.module'

@Module({
	imports: [
		ScheduleModule.forRoot(),
		ConfigModule.forRoot({
			isGlobal: true
		}),
		GoogleRecaptchaModule.forRootAsync({
			global: true,
			imports: [ConfigModule],
			useFactory: getGoogleRecaptchaConfig,
			inject: [ConfigService]
		}),
		ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }]),
		PrismaModule,
		AuthModule,
		UserModule,
		CategoryModule,
		ChannelModule,
		MediaModule,
		VideoModule,
		WatchHistoryModule,
		PlaylistModule,
		SettingsModule,
		FeedbackModule,
		PushModule,
		ReportModule,
		AdminModule
	]
})
export class AppModule {}
