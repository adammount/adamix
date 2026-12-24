import { ConfigService } from '@nestjs/config'

export const getEmailSender = (configService: ConfigService) =>
	configService.get<string>('MAIL_FROM') ||
	`"Adamix" <${configService.get('SMTP_LOGIN')}>`
