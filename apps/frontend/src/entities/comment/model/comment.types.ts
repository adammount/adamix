import type { IChannel } from '@/entities/channel'
import type { IUser } from '@/entities/user'

import type { IPagination } from '@/shared/types/pagination.types'

export interface IComment {
	id: string
	text: string
	createdAt: string
	user: IUser & {
		channel?: IChannel
	}
	videoId: string
	parentId?: string | null
	likesCount: number
	isLiked: boolean
	replies?: IComment[]
}

export interface ICommentsResponse extends IPagination {
	comments: IComment[]
}

export interface ICommentData {
	text: string
	videoId: string
	parentId?: string
}

export interface ICommentUpdateData {
	text: string
}
