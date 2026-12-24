import type { ConfigService } from '@nestjs/config'

export function isDemoEmail(configService: ConfigService, email: string) {
	const domain = configService.get<string>('DEMO_EMAIL_DOMAIN')
	return Boolean(domain) && email.toLowerCase().endsWith(`@${domain}`)
}
