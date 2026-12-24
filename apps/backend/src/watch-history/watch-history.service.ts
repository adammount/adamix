import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { PrismaService } from '@/prisma/prisma.service'
import {
	getPageMeta,
	getPageRange,
	type IPageParams
} from '@/utils/pagination.util'
import { VIDEO_CARD_INCLUDE } from '@/video/video.include'
import { Injectable, NotFoundException } from '@nestjs/common'

@Injectable()
export class WatchHistoryService {
	constructor(private readonly prisma: PrismaService) {}

	async getByUserId(userId: string, pagination: IPageParams) {
		const where = { userId, video: PUBLIC_VIDEO }

		const [items, totalCount] = await Promise.all([
			this.prisma.watchHistory.findMany({
				where,
				orderBy: [{ watchedAt: 'desc' }, { id: 'asc' }],
				include: { video: { include: VIDEO_CARD_INCLUDE } },
				...getPageRange(pagination)
			}),
			this.prisma.watchHistory.count({ where })
		])

		return { items, ...getPageMeta(pagination, totalCount) }
	}

	async addToHistory(userId: string, videoId: string) {
		const [video, settings] = await Promise.all([
			this.prisma.video.findUnique({
				where: { id: videoId },
				select: { id: true }
			}),
			this.prisma.userSettings.findUnique({
				where: { userId },
				select: { watchHistory: true }
			})
		])
		if (!video) throw new NotFoundException('Video not found')

		if (settings?.watchHistory === false) return { position: 0 }

		return this.prisma.watchHistory.upsert({
			where: { userId_videoId: { userId, videoId } },
			update: { watchedAt: new Date() },
			create: { userId, videoId },
			select: { position: true }
		})
	}

	async savePosition(userId: string, videoId: string, position: number) {
		const { count } = await this.prisma.watchHistory.updateMany({
			where: { userId, videoId },
			data: { position }
		})

		return { isSaved: count > 0 }
	}

	async removeFromHistory(userId: string, videoId: string) {
		return this.prisma.watchHistory.deleteMany({ where: { userId, videoId } })
	}

	async clearHistory(userId: string) {
		return this.prisma.watchHistory.deleteMany({ where: { userId } })
	}
}
