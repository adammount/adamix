import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { CookieOptions, Response } from 'express'
import {
	ACCESS_TOKEN_COOKIE,
	ACCESS_TOKEN_TTL_SECONDS,
	REFRESH_TOKEN_COOKIE,
	REFRESH_TOKEN_TTL_SECONDS
} from './auth.constants'
import type { IAuthTokens } from './auth.interface'

@Injectable()
export class AuthCookieService {
	constructor(private readonly configService: ConfigService) {}

	setTokens(res: Response, { accessToken, refreshToken }: IAuthTokens) {
		res.cookie(ACCESS_TOKEN_COOKIE, accessToken, {
			...this.cookieOptions,
			maxAge: ACCESS_TOKEN_TTL_SECONDS * 1000
		})
		res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
			...this.cookieOptions,
			maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000
		})
	}

	clearTokens(res: Response) {
		res.clearCookie(ACCESS_TOKEN_COOKIE, this.cookieOptions)
		res.clearCookie(REFRESH_TOKEN_COOKIE, this.cookieOptions)
	}

	private get cookieOptions(): CookieOptions {
		const domain = this.configService.get<string>('COOKIE_DOMAIN')

		return {
			httpOnly: true,
			secure: this.configService.get('NODE_ENV') === 'production',
			sameSite: 'lax',
			path: '/',
			...(domain ? { domain } : {})
		}
	}
}
