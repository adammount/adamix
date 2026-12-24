import { PUBLIC_VIDEO } from '@/video/video-visibility'
import type { Prisma } from '@/generated/prisma'

export const PLAYLIST_PREVIEW_INCLUDE = {
	_count: { select: { videos: { where: PUBLIC_VIDEO } } },
	videos: {
		where: PUBLIC_VIDEO,
		take: 1,
		orderBy: { viewsCount: 'desc' },
		select: { thumbnailUrl: true }
	}
} satisfies Prisma.PlaylistInclude
