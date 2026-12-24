import type { IComment } from '@/entities/comment'
import type { IVideoWithCounts } from '@/entities/video'

export interface IDashboardChartPoint {
	date: string
	views: number
}

export interface IDashboard {
	totalSubscribers: number
	totalVideos: number
	totalViews: number
	totalLikes: number
	totalComments: number
	latestVideo: IVideoWithCounts | null
	videos: IVideoWithCounts[]
	recentComments: IComment[]
	chart: IDashboardChartPoint[]
}
