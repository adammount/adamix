import type { Prisma } from '@/generated/prisma'

export const VIDEO_CARD_INCLUDE = {
	channel: {
		include: {
			user: true,
			_count: { select: { subscribers: true } }
		}
	}
} satisfies Prisma.VideoInclude

export const NEWEST_FIRST = [
	{ createdAt: 'desc' },
	{ id: 'asc' }
] satisfies Prisma.VideoOrderByWithRelationInput[]
