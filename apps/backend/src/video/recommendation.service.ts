import { PUBLIC_VIDEO } from '@/video/video-visibility'
import type { Prisma } from '@/generated/prisma'
import { PrismaService } from '@/prisma/prisma.service'
import {
	getPageMeta,
	splitPageRange,
	type IPageParams
} from '@/utils/pagination.util'
import { Injectable } from '@nestjs/common'
import { extractTitleWords } from './title-words.util'
import { NEWEST_FIRST, VIDEO_CARD_INCLUDE } from './video.include'

const RECENT_INTERACTIONS_LIMIT = 50
const TITLE_WORDS_LIMIT = 30

@Injectable()
export class RecommendationService {
	constructor(private readonly prisma: PrismaService) {}

	async getForUser(userId: string, pagination: IPageParams) {
		const relevant = await this.getRelevantWhere(userId)

		const [relevantCount, totalCount] = await Promise.all([
			this.prisma.video.count({ where: { ...PUBLIC_VIDEO, AND: relevant } }),
			this.prisma.video.count({ where: PUBLIC_VIDEO })
		])
		const { primary, rest } = splitPageRange(pagination, relevantCount)

		const [relevantVideos, otherVideos] = await Promise.all([
			this.findVideos({ ...PUBLIC_VIDEO, AND: relevant }, primary),
			this.findVideos({ ...PUBLIC_VIDEO, NOT: relevant }, rest)
		])

		return {
			videos: [...relevantVideos, ...otherVideos],
			...getPageMeta(pagination, totalCount)
		}
	}

	private async findVideos(
		where: Prisma.VideoWhereInput,
		range: { skip: number; take: number }
	) {
		if (!range.take) return []

		return this.prisma.video.findMany({
			where,
			include: VIDEO_CARD_INCLUDE,
			orderBy: NEWEST_FIRST,
			...range
		})
	}

	private async getRelevantWhere(
		userId: string
	): Promise<Prisma.VideoWhereInput> {
		const [watched, liked] = await Promise.all([
			this.prisma.watchHistory.findMany({
				where: { userId },
				select: { video: { select: { title: true, tags: true } } },
				orderBy: { watchedAt: 'desc' },
				take: RECENT_INTERACTIONS_LIMIT
			}),
			this.prisma.videoLike.findMany({
				where: { userId },
				select: { video: { select: { title: true, tags: true } } },
				orderBy: { createdAt: 'desc' },
				take: RECENT_INTERACTIONS_LIMIT
			})
		])

		const videos = [...watched, ...liked].map(({ video }) => video)
		const tagIds = [
			...new Set(videos.flatMap(video => video.tags.map(tag => tag.id)))
		]
		const titleWords = extractTitleWords(
			...videos.map(video => video.title)
		).slice(0, TITLE_WORDS_LIMIT)

		return {
			watchHistories: { none: { userId } },
			likes: { none: { userId } },
			OR: [
				{ tags: { some: { id: { in: tagIds } } } },
				{ channel: { subscribers: { some: { id: userId } } } },
				...titleWords.map(word => ({
					title: { contains: word, mode: 'insensitive' as const }
				}))
			]
		}
	}
}
