import type { IChannel } from '@/entities/channel'
import type { IUser } from '@/entities/user'
import type { IVideo } from '@/entities/video'

interface IPlaylist {
	id: string
	title: string
	coverUrl?: string | null
	isPublic: boolean
}

export interface IUserPlaylist extends IPlaylist {
	videos: Pick<IVideo, 'id' | 'thumbnailUrl'>[]
}

export interface IPlaylistPreview extends IPlaylist {
	videos: Pick<IVideo, 'thumbnailUrl'>[]
	_count: {
		videos: number
	}
}

export interface IPlaylistDetail extends IPlaylist {
	user: IUser & { channel?: IChannel }
	videos: IVideo[]
	viewsCount: number
	otherPlaylists: IPlaylistPreview[]
}

export interface IPlaylistData {
	title: string
	videoPublicId?: string
	isPublic?: boolean
}
