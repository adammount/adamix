import { MailerModule, MailerService } from '@nestjs-modules/mailer'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { getEmailProvider } from '@/config/email-provider.config'
import { getMailerConfig } from '@/config/mailer.config'
import { EMAIL_PROVIDER } from './email.provider'
import { EmailService } from './email.service'

@Module({
	imports: [
		MailerModule.forRootAsync({
			imports: [ConfigModule],
			useFactory: getMailerConfig,
			inject: [ConfigService]
		})
	],
	providers: [
		EmailService,
		{
			provide: EMAIL_PROVIDER,
			useFactory: getEmailProvider,
			inject: [ConfigService, MailerService]
		}
	],
	exports: [EmailService]
})
export class EmailModule {}
