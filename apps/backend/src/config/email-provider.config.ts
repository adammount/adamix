import type { EmailProvider } from '@/email/email.provider'
import { MailgunEmailProvider } from '@/email/mailgun-email.provider'
import { SmtpEmailProvider } from '@/email/smtp-email.provider'
import { MailerService } from '@nestjs-modules/mailer'
import { ConfigService } from '@nestjs/config'
import { getEmailSender } from './email-sender.config'

const DEFAULT_MAILGUN_API_URL = 'https://api.mailgun.net'

export const getEmailProvider = (
	configService: ConfigService,
	mailerService: MailerService
): EmailProvider => {
	const apiKey = configService.get<string>('MAILGUN_API_KEY')
	if (!apiKey) return new SmtpEmailProvider(mailerService)

	const domain =
		configService.get<string>('MAILGUN_DOMAIN') ||
		configService.get<string>('SMTP_LOGIN')?.split('@')[1]
	if (!domain) throw new Error('MAILGUN_DOMAIN is required')

	return new MailgunEmailProvider({
		apiKey,
		domain,
		apiUrl:
			configService.get<string>('MAILGUN_API_URL') || DEFAULT_MAILGUN_API_URL,
		from: getEmailSender(configService)
	})
}
