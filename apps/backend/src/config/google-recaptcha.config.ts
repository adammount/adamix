import { ConfigService } from '@nestjs/config'
import { GoogleRecaptchaModuleOptions } from '@nestlab/google-recaptcha'
import { isDev } from '../utils/is-dev.util'

export const getGoogleRecaptchaConfig = async (
	configService: ConfigService
): Promise<GoogleRecaptchaModuleOptions> => ({
	type: 'v2',
	secretKey: configService.get('RECAPTCHA_SECRET_KEY', ''),
	response: req => req.headers.recaptcha,
	skipIf: () => isDev(configService)
})
