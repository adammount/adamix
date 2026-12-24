import type { Prisma } from '@/generated/prisma'
import type {
	UploadPeriod,
	VideoDuration,
	VideoQueryDto,
	VideoSort
} from './dto/video-query.dto'
import { NEWEST_FIRST } from './video.include'

const DAY_MS = 24 * 60 * 60 * 1000

const PERIOD_DAYS: Record<UploadPeriod, number> = {
	day: 1,
	week: 7,
	month: 30,
	year: 365
}

const DURATION_RANGES: Record<VideoDuration, Prisma.IntFilter> = {
	short: { lt: 4 * 60 },
	medium: { gte: 4 * 60, lte: 20 * 60 },
	long: { gt: 20 * 60 }
}

const ORDER_BY: Record<VideoSort, Prisma.VideoOrderByWithRelationInput[]> = {
	newest: NEWEST_FIRST,
	oldest: [{ createdAt: 'asc' }, { id: 'asc' }],
	popular: [{ viewsCount: 'desc' }, { id: 'asc' }]
}

export function getVideoOrder(sort: VideoSort = 'newest') {
	return ORDER_BY[sort]
}

export function getVideoFilter(
	{
		searchTerm,
		duration,
		uploaded
	}: Pick<VideoQueryDto, 'searchTerm' | 'duration' | 'uploaded'>,
	now = Date.now()
): Prisma.VideoWhereInput {
	const contains = { contains: searchTerm, mode: 'insensitive' } as const

	return {
		...(duration && { duration: DURATION_RANGES[duration] }),
		...(uploaded && {
			createdAt: { gte: new Date(now - PERIOD_DAYS[uploaded] * DAY_MS) }
		}),
		...(searchTerm && {
			OR: [
				{ title: contains },
				{ description: contains },
				{ tags: { some: { name: contains } } },
				{ channel: { user: { name: contains } } }
			]
		})
	}
}
