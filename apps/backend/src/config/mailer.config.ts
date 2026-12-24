import { isDev } from '@/utils/is-dev.util'
import { MailerOptions } from '@nestjs-modules/mailer'
import { ConfigService } from '@nestjs/config'

export const getMailerConfig = async (
	configService: ConfigService
): Promise<MailerOptions> => {
	const port = Number(
		configService.get('SMTP_PORT') || (isDev(configService) ? 587 : 465)
	)
	const secure = port === 465

	return {
		transport: {
			host: configService.get('SMTP_SERVER'),
			port,
			secure,
			requireTLS: !secure && !isDev(configService),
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
	}
}
