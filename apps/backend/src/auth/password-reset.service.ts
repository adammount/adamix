import { EmailService } from '@/email/email.service'
import { toLocale } from '@/i18n/locale'
import { PrismaService } from '@/prisma/prisma.service'
import { isDemoEmail } from '@/utils/demo-account.util'
import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { hash } from 'argon2'
import { createHash, randomBytes } from 'crypto'
import { ResetPasswordDto } from './dto/password.dto'

const TOKEN_TTL_MS = 60 * 60 * 1000

@Injectable()
export class PasswordResetService {
	private readonly logger = new Logger(PasswordResetService.name)

	constructor(
		private readonly prisma: PrismaService,
		private readonly emailService: EmailService,
		private readonly configService: ConfigService
	) {}

	async request(email: string) {
		if (isDemoEmail(this.configService, email)) return

		const user = await this.prisma.user.findUnique({
			where: { email },
			select: { id: true, settings: { select: { language: true } } }
		})
		if (!user) return

		const token = randomBytes(32).toString('hex')
		const data = {
			tokenHash: this.hashToken(token),
			expiresAt: new Date(Date.now() + TOKEN_TTL_MS)
		}
		await this.prisma.passwordReset.upsert({
			where: { userId: user.id },
			update: data,
			create: { userId: user.id, ...data }
		})

		const clientUrl =
			this.configService.get('CLIENT_URL') || 'http://localhost:3000'
		this.emailService
			.sendPasswordReset(
				email,
				`${clientUrl}/reset-password?token=${token}`,
				toLocale(user.settings?.language)
			)
			.catch(err => this.logger.error('Password reset email failed', err))
	}

	async reset({ token, password }: ResetPasswordDto) {
		const tokenHash = this.hashToken(token)
		const reset = await this.prisma.passwordReset.findUnique({
			where: { tokenHash }
		})
		const { count } = await this.prisma.passwordReset.deleteMany({
			where: { tokenHash, expiresAt: { gt: new Date() } }
		})
		if (!reset || !count) {
			throw new BadRequestException('The link is invalid or has expired')
		}

		await this.prisma.user.update({
			where: { id: reset.userId },
			data: { password: await hash(password), sessions: { deleteMany: {} } }
		})
	}

	private hashToken(token: string) {
		return createHash('sha256').update(token).digest('hex')
	}
}
