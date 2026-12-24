import type { Locale } from '@/i18n/locale'
import { RequestLocale } from '@/i18n/request-locale.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Body,
	Controller,
	Get,
	HttpCode,
	Post,
	Query,
	Redirect,
	Req,
	Res,
	UnauthorizedException,
	UseGuards
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Throttle, ThrottlerGuard } from '@nestjs/throttler'
import { Recaptcha } from '@nestlab/google-recaptcha'
import type { Request, Response } from 'express'
import { AuthCookieService } from './auth-cookie.service'
import { REFRESH_TOKEN_COOKIE } from './auth.constants'
import { AuthService } from './auth.service'
import { Auth } from './decorators/auth.decorator'
import { AuthDto } from './dto/auth.dto'
import { OriginGuard } from './guards/origin.guard'
import { ForgotPasswordDto, ResetPasswordDto } from './dto/password.dto'
import { EmailVerificationService } from './email-verification.service'
import { PasswordResetService } from './password-reset.service'
import { SessionService } from './session.service'

@Controller()
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly authCookieService: AuthCookieService,
		private readonly sessionService: SessionService,
		private readonly emailVerification: EmailVerificationService,
		private readonly passwordReset: PasswordResetService,
		private readonly configService: ConfigService
	) {}

	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 10, ttl: 60_000 } })
	@Recaptcha()
	@Post('auth/login')
	async login(
		@Body() dto: AuthDto,
		@RequestLocale() locale: Locale,
		@Res({ passthrough: true }) res: Response
	) {
		const { user, tokens } = await this.authService.login(dto, locale)
		this.authCookieService.setTokens(res, tokens)
		return { user }
	}

	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 5, ttl: 60_000 } })
	@Recaptcha()
	@Post('auth/register')
	async register(
		@Body() dto: AuthDto,
		@RequestLocale() locale: Locale,
		@Res({ passthrough: true }) res: Response
	) {
		const { user, tokens } = await this.authService.register(dto, locale)
		this.authCookieService.setTokens(res, tokens)
		return { user }
	}

	@Get('verify-email')
	@UseGuards(ThrottlerGuard)
	@Redirect()
	async verifyEmail(@Query('token') token?: string) {
		if (!token) {
			throw new UnauthorizedException('Token not passed')
		}

		await this.emailVerification.verify(token)

		const clientUrl =
			this.configService.get('CLIENT_URL') || 'http://localhost:3000'
		return { url: `${clientUrl}/verified`, statusCode: 302 }
	}

	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 3, ttl: 60_000 } })
	@Auth()
	@Post('auth/resend-verification')
	async resendVerification(@CurrentUser('id') userId: string) {
		await this.emailVerification.send(userId)
		return true
	}

	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 5, ttl: 60_000 } })
	@Recaptcha()
	@Post('auth/forgot-password')
	async forgotPassword(@Body() { email }: ForgotPasswordDto) {
		await this.passwordReset.request(email)
		return true
	}

	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 10, ttl: 60_000 } })
	@Post('auth/reset-password')
	async resetPassword(@Body() dto: ResetPasswordDto) {
		await this.passwordReset.reset(dto)
		return true
	}

	@HttpCode(200)
	@UseGuards(OriginGuard)
	@Post('auth/access-token')
	async getNewTokens(
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response
	) {
		try {
			const { user, tokens } = await this.authService.getNewTokens(
				req.cookies[REFRESH_TOKEN_COOKIE]
			)
			this.authCookieService.setTokens(res, tokens)
			return { user }
		} catch (err) {
			if (err instanceof UnauthorizedException) {
				this.authCookieService.clearTokens(res)
			}
			throw err
		}
	}

	@HttpCode(200)
	@Post('auth/logout')
	async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
		this.authCookieService.clearTokens(res)
		await this.sessionService.end(req.cookies[REFRESH_TOKEN_COOKIE])
		return true
	}
}
