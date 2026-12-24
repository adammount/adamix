import type { IPlaylistPreview } from '@/entities/playlist'
import type { IUser } from '@/entities/user'
import type { IVideo } from '@/entities/video'

export interface IChannel {
	id: string
	slug: string
	description: string
	isVerified: boolean
	avatarUrl: string
	bannerUrl: string
	user?: IUser
	_count?: {
		subscribers: number
	}
	createdAt: string
}

export interface IChannelDetail extends IChannel {
	user: IUser
	videos: IVideo[]
	_count: {
		subscribers: number
		videos: number
	}
	playlists: IPlaylistPreview[]
	isHidden: boolean
}
