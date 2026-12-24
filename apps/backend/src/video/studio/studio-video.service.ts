import { ChannelService } from '@/channel/channel.service'
import type { Prisma, Video } from '@/generated/prisma'
import { MediaCleanupService } from '@/media/media-cleanup.service'
import { NotificationService } from '@/notification/notification.service'
import { PrismaService } from '@/prisma/prisma.service'
import { getPageMeta, getPageRange } from '@/utils/pagination.util'
import {
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { nanoid } from 'nanoid'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import { CreateVideoDto, UpdateVideoDto } from '../dto/video.dto'
import { NEWEST_FIRST } from '../video.include'

const STUDIO_VIDEO_INCLUDE = {
	tags: true,
	categories: true,
	_count: { select: { likes: true, comments: true } }
} satisfies Prisma.VideoInclude

@Injectable()
export class StudioVideoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly channelService: ChannelService,
		private readonly mediaCleanup: MediaCleanupService,
		private readonly notifications: NotificationService
	) {}

	async getAll(
		channelId: string | undefined,
		{ searchTerm, ...pagination }: PaginationQueryDto
	) {
		if (!channelId) return { videos: [], ...getPageMeta(pagination, 0) }

		const contains = { contains: searchTerm, mode: 'insensitive' } as const
		const where: Prisma.VideoWhereInput = {
			channelId,
			...(searchTerm && {
				OR: [{ title: contains }, { description: contains }]
			})
		}

		const [videos, totalCount] = await Promise.all([
			this.prisma.video.findMany({
				where,
				orderBy: NEWEST_FIRST,
				include: STUDIO_VIDEO_INCLUDE,
				...getPageRange(pagination)
			}),
			this.prisma.video.count({ where })
		])

		return { videos, ...getPageMeta(pagination, totalCount) }
	}

	async byId(channelId: string | undefined, id: string) {
		await this.ensureOwnership(channelId, id)

		return this.prisma.video.findUnique({
			where: { id },
			include: STUDIO_VIDEO_INCLUDE
		})
	}

	async create(
		userId: string,
		{ tags = [], categories = [], isPublic = true, ...data }: CreateVideoDto
	) {
		const video = await this.prisma.video.create({
			data: {
				...data,
				isPublic,
				publicId: nanoid(10),
				channelId: await this.ensureChannel(userId),
				tags: { connectOrCreate: this.toTagRelations(tags) },
				categories: { connect: await this.findCategories(categories) }
			},
			select: { id: true }
		})

		this.notifications.notifyAboutVideo(video.id)

		return video.id
	}

	async update(
		channelId: string | undefined,
		id: string,
		{ tags, categories, ...data }: UpdateVideoDto
	) {
		const previous = await this.ensureOwnership(channelId, id)

		const video = await this.prisma.video.update({
			where: { id },
			data: {
				...data,
				...(tags && {
					tags: { set: [], connectOrCreate: this.toTagRelations(tags) }
				}),
				...(categories && {
					categories: { set: await this.findCategories(categories) }
				})
			}
		})
		await this.removeMedia(previous)
		if (!previous.isPublic) this.notifications.notifyAboutVideo(id)

		return video
	}

	async delete(channelId: string | undefined, id: string) {
		const previous = await this.ensureOwnership(channelId, id)
		const video = await this.prisma.video.delete({ where: { id } })
		await this.removeMedia(previous)

		return video
	}

	private removeMedia({
		thumbnailUrl,
		videoFileName
	}: Pick<Video, 'thumbnailUrl' | 'videoFileName'>) {
		return this.mediaCleanup.removeUnused({
			imageUrls: [thumbnailUrl],
			videoFileNames: [videoFileName]
		})
	}

	private findCategories(slugs: string[]) {
		return this.prisma.category.findMany({
			where: { slug: { in: slugs } },
			select: { id: true }
		})
	}

	private toTagRelations(tags: string[]) {
		return tags.map(name => ({ where: { name }, create: { name } }))
	}

	private async ensureChannel(userId: string) {
		const user = await this.prisma.user.findUniqueOrThrow({
			where: { id: userId },
			select: { email: true, channel: { select: { id: true } } }
		})
		if (user.channel) return user.channel.id

		const channel = await this.prisma.channel.create({
			data: {
				userId,
				slug: await this.channelService.generateSlug(user.email)
			},
			select: { id: true }
		})

		return channel.id
	}

	private async ensureOwnership(channelId: string | undefined, id: string) {
		const video = await this.prisma.video.findUnique({
			where: { id },
			select: {
				channelId: true,
				isPublic: true,
				thumbnailUrl: true,
				videoFileName: true
			}
		})
		if (!video) throw new NotFoundException('Video not found')
		if (video.channelId !== channelId) {
			throw new ForbiddenException('You do not own this video')
		}

		return video
	}
}
