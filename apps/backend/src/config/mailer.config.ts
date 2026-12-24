import { isDev } from '@/utils/is-dev.util'
import { MailerOptions } from '@nestjs-modules/mailer'
import { ConfigService } from '@nestjs/config'

export const getMailerConfig = async (
	configService: ConfigService
): Promise<MailerOptions> => ({
	transport: {
		host: configService.get('SMTP_SERVER'),
		port: isDev(configService) ? 587 : 465,
		secure: !isDev(configService),
		auth: {
			user: configService.get('SMTP_LOGIN'),
			pass: configService.get('SMTP_PASSWORD')
		},
		connectionTimeout: 10000,
		greetingTimeout: 10000,
		socketTimeout: 15000
	},
	defaults: {
		from:
			configService.get('MAIL_FROM') ||
			`"Adamix" <${configService.get('SMTP_LOGIN')}>`
	}
})
