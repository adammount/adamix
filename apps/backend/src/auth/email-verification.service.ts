import { EmailService } from '@/email/email.service'
import { toLocale } from '@/i18n/locale'
import { PrismaService } from '@/prisma/prisma.service'
import { isDemoEmail } from '@/utils/demo-account.util'
import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class EmailVerificationService {
	private readonly logger = new Logger(EmailVerificationService.name)

	constructor(
		private readonly prisma: PrismaService,
		private readonly emailService: EmailService,
		private readonly configService: ConfigService
	) {}

	async send(userId: string) {
		const { email, verificationToken, settings } =
			await this.prisma.user.findUniqueOrThrow({
				where: { id: userId },
				select: {
					email: true,
					verificationToken: true,
					settings: { select: { language: true } }
				}
			})
		if (!verificationToken) {
			throw new BadRequestException('Email is already verified')
		}

		if (isDemoEmail(this.configService, email)) {
			throw new BadRequestException('Demo accounts cannot receive email')
		}

		const apiUrl = this.configService.get('API_URL') || 'http://localhost:4200'
		await this.emailService.sendVerification(
			email,
			`${apiUrl}/verify-email?token=${verificationToken}`,
			toLocale(settings?.language)
		)
	}

	sendInBackground(userId: string) {
		this.send(userId).catch(err =>
			this.logger.error('Verification email failed', err)
		)
	}

	async verify(token: string) {
		const { count } = await this.prisma.user.updateMany({
			where: { verificationToken: token },
			data: { verificationToken: null }
		})
		if (!count) throw new NotFoundException('Token not exists!')
	}
}
