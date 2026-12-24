import { ChannelService } from '@/channel/channel.service'
import type { Locale } from '@/i18n/locale'
import { PrismaService } from '@/prisma/prisma.service'
import { SettingsService } from '@/settings/settings.service'
import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	UnauthorizedException
} from '@nestjs/common'
import { hash, verify } from 'argon2'
import { AuthDto } from './dto/auth.dto'
import { EmailVerificationService } from './email-verification.service'
import { SessionService } from './session.service'

const SESSION_USER_SELECT = { id: true, name: true, email: true } as const

interface ISessionUser {
	id: string
	name: string | null
	email: string
}

@Injectable()
export class AuthService {
	constructor(
		private readonly sessionService: SessionService,
		private readonly channelService: ChannelService,
		private readonly emailVerification: EmailVerificationService,
		private readonly settings: SettingsService,
		private readonly prisma: PrismaService
	) {}

	async login({ email, password }: AuthDto, language: Locale) {
		const user = await this.prisma.user.findUnique({
			where: { email },
			select: { ...SESSION_USER_SELECT, password: true, isBlocked: true }
		})

		if (!user || !(await verify(user.password, password))) {
			throw new UnauthorizedException('Email or password invalid')
		}
		if (user.isBlocked) throw new ForbiddenException('Account is blocked')

		await this.settings.update(user.id, { language })

		return this.createSession(user)
	}

	async register({ email, password }: AuthDto, language: Locale) {
		const existingUser = await this.prisma.user.findUnique({
			where: { email },
			select: { id: true }
		})
		if (existingUser) {
			throw new BadRequestException('User already exists')
		}

		const user = await this.prisma.user.create({
			data: {
				email,
				password: await hash(password),
				settings: { create: { language } },
				channel: {
					create: { slug: await this.channelService.generateSlug(email) }
				}
			},
			select: SESSION_USER_SELECT
		})

		this.emailVerification.sendInBackground(user.id)

		return this.createSession(user)
	}

	async getNewTokens(refreshToken?: string) {
		const { userId, tokens } = await this.sessionService.refresh(refreshToken)
		const user = await this.prisma.user.findUniqueOrThrow({
			where: { id: userId },
			select: SESSION_USER_SELECT
		})

		return { user, tokens }
	}

	private async createSession({ id, name, email }: ISessionUser) {
		return {
			user: { id, name, email },
			tokens: await this.sessionService.create(id)
		}
	}
}
