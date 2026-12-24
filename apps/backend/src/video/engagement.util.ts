interface IRankedVideo {
	viewsCount: number
	createdAt: Date
	_count: { likes: number; comments: number }
}

const HOUR_MS = 60 * 60 * 1000

export function getEngagementScore(
	{ viewsCount, createdAt, _count }: IRankedVideo,
	now = Date.now()
) {
	const hoursSincePublished = (now - createdAt.getTime()) / HOUR_MS
	const engagement = viewsCount + _count.likes * 2 + _count.comments * 3

	return engagement / Math.pow(hoursSincePublished + 2, 1.5)
}
