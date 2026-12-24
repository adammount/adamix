import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { PLAYLIST_PREVIEW_INCLUDE } from '@/playlist/playlist.include'
import { PrismaService } from '@/prisma/prisma.service'
import { generateUniqueSlug, slugifyEmail } from '@/utils/slug.util'
import { VIDEO_CARD_INCLUDE } from '@/video/video.include'
import { Injectable, NotFoundException } from '@nestjs/common'
import {
	buildDailyChart,
	getChartStart,
	type IChartPoint
} from './daily-chart.util'

const CHART_DAYS = 28
const PREVIEW_VIDEOS_LIMIT = 3
const RECENT_COMMENTS_LIMIT = 5

@Injectable()
export class ChannelService {
	constructor(private readonly prisma: PrismaService) {}

	async bySlug(slug: string) {
		const channel = await this.prisma.channel.findUnique({
			where: { slug, user: { isBlocked: false } },
			include: {
				user: true,
				videos: {
					where: PUBLIC_VIDEO,
					orderBy: { createdAt: 'desc' },
					take: PREVIEW_VIDEOS_LIMIT,
					include: VIDEO_CARD_INCLUDE
				},
				_count: {
					select: { subscribers: true, videos: { where: PUBLIC_VIDEO } }
				}
			}
		})
		if (!channel) throw new NotFoundException('Channel not found')

		const settings = await this.prisma.userSettings.findUnique({
			where: { userId: channel.userId },
			select: { profileVisibility: true }
		})
		if (settings?.profileVisibility === false) {
			return {
				...channel,
				description: null,
				videos: [],
				playlists: [],
				isHidden: true
			}
		}

		const playlists = await this.prisma.playlist.findMany({
			where: { userId: channel.userId, isPublic: true },
			include: PLAYLIST_PREVIEW_INCLUDE,
			orderBy: { createdAt: 'desc' }
		})

		return { ...channel, playlists, isHidden: false }
	}

	async generateSlug(email: string) {
		return generateUniqueSlug(slugifyEmail(email), async slug =>
			Boolean(
				await this.prisma.channel.findUnique({
					where: { slug },
					select: { id: true }
				})
			)
		)
	}

	async getDashboard(userId: string) {
		const channel = await this.prisma.channel.findUnique({
			where: { userId },
			select: { id: true, _count: { select: { subscribers: true } } }
		})
		if (!channel) throw new NotFoundException('Channel not found')

		const channelId = channel.id
		const chartStart = getChartStart(CHART_DAYS)

		const [
			totals,
			totalLikes,
			totalComments,
			videos,
			recentComments,
			viewsByDay
		] = await Promise.all([
			this.prisma.video.aggregate({
				where: { channelId },
				_sum: { viewsCount: true },
				_count: true
			}),
			this.prisma.videoLike.count({ where: { video: { channelId } } }),
			this.prisma.videoComment.count({ where: { video: { channelId } } }),
			this.prisma.video.findMany({
				where: { channelId },
				orderBy: { createdAt: 'desc' },
				take: PREVIEW_VIDEOS_LIMIT,
				include: { _count: { select: { likes: true, comments: true } } }
			}),
			this.prisma.videoComment.findMany({
				where: { video: { channelId } },
				include: { user: { include: { channel: true } } },
				orderBy: { createdAt: 'desc' },
				take: RECENT_COMMENTS_LIMIT
			}),
			this.prisma.$queryRaw<IChartPoint[]>`
				SELECT to_char(h.watched_at, 'YYYY-MM-DD') AS date, COUNT(*)::int AS views
				FROM watch_history h
				JOIN video v ON v.id = h.video_id
				WHERE v.channel_id = ${channelId} AND h.watched_at >= ${chartStart}
				GROUP BY 1
			`
		])

		return {
			totalSubscribers: channel._count.subscribers,
			totalVideos: totals._count,
			totalViews: totals._sum.viewsCount ?? 0,
			totalLikes,
			totalComments,
			latestVideo: videos[0] ?? null,
			videos,
			recentComments,
			chart: buildDailyChart(viewsByDay, chartStart, CHART_DAYS)
		}
	}

	async toggleSubscribe(slug: string, userId: string) {
		const channel = await this.prisma.channel.findUnique({
			where: { slug },
			select: {
				id: true,
				subscribers: { where: { id: userId }, select: { id: true } }
			}
		})
		if (!channel) throw new NotFoundException('Channel not found')

		const isSubscribed = !channel.subscribers.length

		await this.prisma.channel.update({
			where: { id: channel.id },
			data: {
				subscribers: isSubscribed
					? { connect: { id: userId } }
					: { disconnect: { id: userId } }
			}
		})

		return { isSubscribed }
	}
}
