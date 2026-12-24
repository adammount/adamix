import type { Prisma } from '@/generated/prisma'
import { PrismaService } from '@/prisma/prisma.service'
import {
	getPageMeta,
	getPageRange,
	type IPageParams,
	splitPageRange
} from '@/utils/pagination.util'
import { Injectable, NotFoundException } from '@nestjs/common'
import { VideoQueryDto } from './dto/video-query.dto'
import { getEngagementScore } from './engagement.util'
import { extractTitleWords } from './title-words.util'
import { getVideoFilter, getVideoOrder } from './video-filter.util'
import { NEWEST_FIRST, VIDEO_CARD_INCLUDE } from './video.include'
import {
	getWatchableVideo,
	type IViewer,
	PUBLIC_VIDEO
} from './video-visibility'

const TRENDING_WINDOW_MS = 7 * 24 * 60 * 60 * 1000
const SIMILAR_LIMIT = 6

type IVideoPageQuery = IPageParams & Partial<VideoQueryDto>

@Injectable()
export class VideoService {
	constructor(private readonly prisma: PrismaService) {}

	async getPublicPage(
		filter: Prisma.VideoWhereInput,
		{ page, limit, sort, ...query }: IVideoPageQuery
	) {
		const pagination = { page, limit }
		const where: Prisma.VideoWhereInput = {
			AND: [filter, getVideoFilter(query)],
			...PUBLIC_VIDEO
		}

		const [videos, totalCount] = await Promise.all([
			this.prisma.video.findMany({
				where,
				orderBy: getVideoOrder(sort),
				include: VIDEO_CARD_INCLUDE,
				...getPageRange(pagination)
			}),
			this.prisma.video.count({ where })
		])

		return { videos, ...getPageMeta(pagination, totalCount) }
	}

	async byPublicId(publicId: string, viewer?: IViewer) {
		const video = await this.prisma.video.findFirst({
			where: { publicId, ...getWatchableVideo(viewer) },
			include: {
				...VIDEO_CARD_INCLUDE,
				tags: true,
				_count: { select: { likes: true, comments: true } }
			}
		})
		if (!video) throw new NotFoundException('Video not found')

		return { ...video, similarVideos: await this.getSimilar(video) }
	}

	async getTrending(pagination: IPageParams) {
		const windowStart = new Date(Date.now() - TRENDING_WINDOW_MS)

		const [recentVideos, olderCount] = await Promise.all([
			this.prisma.video.findMany({
				where: { ...PUBLIC_VIDEO, createdAt: { gte: windowStart } },
				select: {
					id: true,
					viewsCount: true,
					createdAt: true,
					_count: { select: { likes: true, comments: true } }
				}
			}),
			this.prisma.video.count({
				where: { ...PUBLIC_VIDEO, createdAt: { lt: windowStart } }
			})
		])

		const { primary, rest } = splitPageRange(pagination, recentVideos.length)
		const ids = recentVideos
			.map(video => ({ id: video.id, score: getEngagementScore(video) }))
			.sort((a, b) => b.score - a.score)
			.slice(primary.skip, primary.skip + primary.take)
			.map(({ id }) => id)

		const [trendingVideos, popularVideos] = await Promise.all([
			this.prisma.video.findMany({
				where: { id: { in: ids } },
				include: VIDEO_CARD_INCLUDE
			}),
			this.prisma.video.findMany({
				where: { ...PUBLIC_VIDEO, createdAt: { lt: windowStart } },
				orderBy: getVideoOrder('popular'),
				include: VIDEO_CARD_INCLUDE,
				...rest
			})
		])

		trendingVideos.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
		return {
			videos: [...trendingVideos, ...popularVideos],
			...getPageMeta(pagination, recentVideos.length + olderCount)
		}
	}

	async updateViewsCount(publicId: string) {
		const { count } = await this.prisma.video.updateMany({
			where: { publicId, ...PUBLIC_VIDEO },
			data: { viewsCount: { increment: 1 } }
		})
		if (!count) throw new NotFoundException('Video not found')

		return true
	}

	private async getSimilar({
		id,
		title,
		channelId,
		tags
	}: {
		id: string
		title: string
		channelId: string
		tags: { id: string }[]
	}) {
		const titleWords = extractTitleWords(title)

		return this.prisma.video.findMany({
			where: {
				id: { not: id },
				...PUBLIC_VIDEO,
				OR: [
					{ channelId },
					{ tags: { some: { id: { in: tags.map(tag => tag.id) } } } },
					{
						tags: { some: { name: { in: titleWords, mode: 'insensitive' } } }
					},
					...titleWords.map(word => ({
						title: { contains: word, mode: 'insensitive' as const }
					}))
				]
			},
			include: VIDEO_CARD_INCLUDE,
			orderBy: NEWEST_FIRST,
			take: SIMILAR_LIMIT
		})
	}
}
