import { MailerService } from '@nestjs-modules/mailer'
import type { EmailProvider, IEmailMessage } from './email.provider'

export class SmtpEmailProvider implements EmailProvider {
	constructor(private readonly mailerService: MailerService) {}

	async send(message: IEmailMessage) {
		await this.mailerService.sendMail(message)
	}
}
