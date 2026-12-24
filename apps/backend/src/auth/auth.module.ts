import { ChannelModule } from '@/channel/channel.module'
import { getJWTConfig } from '@/config/jwt.config'
import { EmailModule } from '@/email/email.module'
import { SettingsModule } from '@/settings/settings.module'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { AuthCookieService } from './auth-cookie.service'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { EmailVerificationService } from './email-verification.service'
import { PasswordResetService } from './password-reset.service'
import { SessionService } from './session.service'
import { JwtStrategy } from './strategies/jwt.strategy'

@Module({
	controllers: [AuthController],
	imports: [
		JwtModule.registerAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: getJWTConfig
		}),
		ChannelModule,
		EmailModule,
		SettingsModule
	],
	providers: [
		AuthService,
		AuthCookieService,
		SessionService,
		EmailVerificationService,
		PasswordResetService,
		JwtStrategy
	],
	exports: [AuthCookieService, SessionService, EmailVerificationService]
})
export class AuthModule {}
