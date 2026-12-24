import type { IChannel } from '@/entities/channel'

import type { IPagination } from '@/shared/types/pagination.types'

import type { EnumVideoPlayerQuality } from './video-qualities'

export interface IVideo {
	id: string
	publicId: string
	title: string
	description: string
	thumbnailUrl: string
	videoFileName: string
	maxResolution: EnumVideoPlayerQuality
	viewsCount: number
	duration: number
	isPublic: boolean
	isBlocked: boolean
	channel: IChannel
	createdAt: string
	updatedAt: string
}

export interface IVideoWithCounts extends IVideo {
	_count: {
		likes: number
		comments: number
	}
}

export interface ISingleVideo extends IVideoWithCounts {
	similarVideos: IVideo[]
}

export interface IVideoFilters {
	sort?: 'oldest' | 'popular'
	uploaded?: 'day' | 'week' | 'month' | 'year'
	duration?: 'short' | 'medium' | 'long'
}

export interface IStudioVideo extends IVideoWithCounts {
	categories: {
		id: string
		slug: string
	}[]
	tags: {
		id: string
		name: string
	}[]
}

export interface ILikeState {
	isLiked: boolean
	likesCount: number
}

export interface IVideosPagination extends IPagination {
	videos: IVideo[]
}

export interface IStudioVideosPagination extends IPagination {
	videos: IStudioVideo[]
}

export interface ILikedVideo extends IVideo {
	likedAt: string
}

export interface ILikedVideosResponse extends IPagination {
	videos: ILikedVideo[]
}

export interface IWatchHistoryItem {
	id: string
	watchedAt: string
	video: IVideo
}

export interface IWatchHistoryResponse extends IPagination {
	items: IWatchHistoryItem[]
}
