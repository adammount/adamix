import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { EmailVerificationService } from '@/auth/email-verification.service'
import { MediaCleanupService } from '@/media/media-cleanup.service'
import { PrismaService } from '@/prisma/prisma.service'
import { isDemoEmail } from '@/utils/demo-account.util'
import {
	getPageMeta,
	getPageRange,
	type IPageParams
} from '@/utils/pagination.util'
import { VIDEO_CARD_INCLUDE } from '@/video/video.include'
import { VideoService } from '@/video/video.service'
import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { hash, verify } from 'argon2'
import { randomUUID } from 'crypto'
import { UpdateUserDto } from './dto/update-user.dto'

@Injectable()
export class UserService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly videoService: VideoService,
		private readonly emailVerification: EmailVerificationService,
		private readonly mediaCleanup: MediaCleanupService,
		private readonly configService: ConfigService
	) {}

	async getProfile(id: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			omit: { email: false, verificationToken: false, role: false },
			include: {
				channel: true,
				subscriptions: { include: { user: true } }
			}
		})
		if (!user) throw new NotFoundException('User not found')

		const { verificationToken, ...profile } = user
		return { ...profile, isEmailVerified: !verificationToken }
	}

	async getSubscribedVideos(id: string, pagination: IPageParams) {
		return this.videoService.getPublicPage(
			{ channel: { subscribers: { some: { id } } } },
			pagination
		)
	}

	async getLikedVideos(id: string, pagination: IPageParams) {
		const where = { userId: id, video: PUBLIC_VIDEO }

		const [likes, totalCount] = await Promise.all([
			this.prisma.videoLike.findMany({
				where,
				include: { video: { include: VIDEO_CARD_INCLUDE } },
				orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
				...getPageRange(pagination)
			}),
			this.prisma.videoLike.count({ where })
		])

		return {
			videos: likes.map(({ video, createdAt }) => ({
				...video,
				likedAt: createdAt
			})),
			...getPageMeta(pagination, totalCount)
		}
	}

	async updateProfile(
		id: string,
		{ channel, password, currentPassword, name, email }: UpdateUserDto
	) {
		const user = await this.prisma.user.findUniqueOrThrow({
			where: { id },
			select: {
				email: true,
				password: true,
				channel: { select: { avatarUrl: true, bannerUrl: true } }
			}
		})
		const newEmail = email && email !== user.email ? email : undefined

		if (newEmail || password) {
			this.ensureNotDemo(user.email)
			await this.ensurePassword(user.password, currentPassword)
		}
		if (newEmail) await this.ensureEmailIsFree(newEmail)
		if (channel) await this.ensureSlugIsFree(channel.slug, id)

		await this.prisma.user.update({
			where: { id },
			data: {
				name,
				...(password && {
					password: await hash(password),
					sessions: { deleteMany: {} }
				}),
				...(newEmail && {
					email: newEmail,
					verificationToken: randomUUID()
				}),
				...(channel && {
					channel: { upsert: { create: channel, update: channel } }
				})
			}
		})

		if (newEmail) this.emailVerification.sendInBackground(id)
		await this.mediaCleanup.removeUnused({
			imageUrls: [user.channel?.avatarUrl, user.channel?.bannerUrl]
		})

		return this.getProfile(id)
	}

	async deleteAccount(id: string, currentPassword: string) {
		const { email, password, channel } =
			await this.prisma.user.findUniqueOrThrow({
				where: { id },
				select: {
					email: true,
					password: true,
					channel: {
						select: {
							avatarUrl: true,
							bannerUrl: true,
							videos: { select: { thumbnailUrl: true, videoFileName: true } }
						}
					}
				}
			})
		this.ensureNotDemo(email)
		await this.ensurePassword(password, currentPassword)

		await this.prisma.user.delete({ where: { id } })

		const videos = channel?.videos ?? []
		await this.mediaCleanup.removeUnused({
			imageUrls: [
				channel?.avatarUrl,
				channel?.bannerUrl,
				...videos.map(({ thumbnailUrl }) => thumbnailUrl)
			],
			videoFileNames: videos.map(({ videoFileName }) => videoFileName)
		})
	}

	private ensureNotDemo(email: string) {
		if (isDemoEmail(this.configService, email)) {
			throw new ForbiddenException('Demo accounts cannot be changed')
		}
	}

	private async ensurePassword(passwordHash: string, password?: string) {
		if (!password || !(await verify(passwordHash, password))) {
			throw new BadRequestException('Current password is incorrect')
		}
	}

	private async ensureEmailIsFree(email: string) {
		const owner = await this.prisma.user.findUnique({
			where: { email },
			select: { id: true }
		})
		if (owner) throw new ConflictException('Email busy')
	}

	private async ensureSlugIsFree(slug: string, userId: string) {
		const channel = await this.prisma.channel.findUnique({
			where: { slug },
			select: { userId: true }
		})
		if (channel && channel.userId !== userId) {
			throw new ConflictException('Slug busy')
		}
	}
}
