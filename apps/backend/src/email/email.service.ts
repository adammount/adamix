import type { Locale } from '@/i18n/locale'
import ActionEmail, { type IActionEmailProps } from '@email/action.email'
import { MailerService } from '@nestjs-modules/mailer'
import { Injectable } from '@nestjs/common'
import { render } from '@react-email/render'
import {
	NOTIFICATION_TEXTS,
	PASSWORD_RESET_TEXTS,
	VERIFICATION_TEXTS
} from './email.texts'

interface INotificationContent {
	title: string
	text: string
	url: string
}

@Injectable()
export class EmailService {
	constructor(private readonly mailerService: MailerService) {}

	sendVerification(to: string, url: string, locale: Locale) {
		return this.send(to, { ...VERIFICATION_TEXTS[locale], url })
	}

	sendPasswordReset(to: string, url: string, locale: Locale) {
		return this.send(to, { ...PASSWORD_RESET_TEXTS[locale], url })
	}

	sendNotification(to: string, content: INotificationContent, locale: Locale) {
		return this.send(to, { ...NOTIFICATION_TEXTS[locale], ...content })
	}

	private async send(to: string, props: IActionEmailProps) {
		return this.mailerService.sendMail({
			to,
			subject: props.title,
			html: await render(ActionEmail(props))
		})
	}
}
