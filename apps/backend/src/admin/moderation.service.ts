import type { PaginationQueryDto } from '@/dto/pagination.dto'
import type { Prisma } from '@/generated/prisma'
import { MediaCleanupService } from '@/media/media-cleanup.service'
import { PrismaService } from '@/prisma/prisma.service'
import { getPageMeta, getPageRange } from '@/utils/pagination.util'
import { NEWEST_FIRST, VIDEO_CARD_INCLUDE } from '@/video/video.include'
import { Injectable, NotFoundException } from '@nestjs/common'

const LATEST_FIRST = [{ createdAt: 'desc' as const }, { id: 'asc' as const }]

@Injectable()
export class ModerationService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly mediaCleanup: MediaCleanupService
	) {}

	async getOverview() {
		const [users, videos, comments, reports, feedback] = await Promise.all([
			this.prisma.user.count(),
			this.prisma.video.count(),
			this.prisma.videoComment.count(),
			this.prisma.report.count(),
			this.prisma.feedback.count()
		])

		return { users, videos, comments, reports, feedback }
	}

	async getVideos({ searchTerm, ...pagination }: PaginationQueryDto) {
		const contains = { contains: searchTerm, mode: 'insensitive' } as const
		const where: Prisma.VideoWhereInput = searchTerm
			? { OR: [{ title: contains }, { channel: { user: { name: contains } } }] }
			: {}

		const [videos, totalCount] = await Promise.all([
			this.prisma.video.findMany({
				where,
				include: VIDEO_CARD_INCLUDE,
				orderBy: NEWEST_FIRST,
				...getPageRange(pagination)
			}),
			this.prisma.video.count({ where })
		])

		return { videos, ...getPageMeta(pagination, totalCount) }
	}

	async setVideoBlocked(id: string, isBlocked: boolean) {
		const { count } = await this.prisma.video.updateMany({
			where: { id },
			data: { isBlocked }
		})
		if (!count) throw new NotFoundException('Video not found')

		if (isBlocked)
			await this.prisma.report.deleteMany({ where: { videoId: id } })
		return { id, isBlocked }
	}

	async deleteVideo(id: string) {
		const video = await this.prisma.video.findUnique({
			where: { id },
			select: { thumbnailUrl: true, videoFileName: true }
		})
		if (!video) throw new NotFoundException('Video not found')

		await this.prisma.video.delete({ where: { id } })
		await this.mediaCleanup.removeUnused({
			imageUrls: [video.thumbnailUrl],
			videoFileNames: [video.videoFileName]
		})
		return { id }
	}

	async deleteComment(id: string) {
		const { count } = await this.prisma.videoComment.deleteMany({
			where: { id }
		})
		if (!count) throw new NotFoundException('Comment not found')

		return { id }
	}

	async getReports(pagination: PaginationQueryDto) {
		const [reports, totalCount] = await Promise.all([
			this.prisma.report.findMany({
				include: {
					user: { select: { id: true, name: true } },
					video: { select: { id: true, publicId: true, title: true } },
					comment: {
						select: {
							id: true,
							text: true,
							user: { select: { id: true, name: true } },
							video: { select: { publicId: true, title: true } }
						}
					}
				},
				orderBy: LATEST_FIRST,
				...getPageRange(pagination)
			}),
			this.prisma.report.count()
		])

		return { reports, ...getPageMeta(pagination, totalCount) }
	}

	async dismissReport(id: string) {
		await this.prisma.report.deleteMany({ where: { id } })
		return { id }
	}

	async getFeedback(pagination: PaginationQueryDto) {
		const [feedback, totalCount] = await Promise.all([
			this.prisma.feedback.findMany({
				include: { user: { select: { id: true, name: true, email: true } } },
				orderBy: LATEST_FIRST,
				...getPageRange(pagination)
			}),
			this.prisma.feedback.count()
		])

		return { feedback, ...getPageMeta(pagination, totalCount) }
	}

	async deleteFeedback(id: string) {
		await this.prisma.feedback.deleteMany({ where: { id } })
		return { id }
	}
}
