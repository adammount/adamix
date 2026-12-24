import type { IVideo } from '@/entities/video'

import type { IPagination } from '@/shared/types/pagination.types'

export interface ICategory {
	id: string
	name: string
	slug: string
	createdAt: string
	updatedAt: string
}

export type ICategoryData = Pick<ICategory, 'name' | 'slug'>

export interface ICategoryWithPreview extends ICategory {
	_count: {
		videos: number
	}
	videos: {
		thumbnailUrl: string
	}[]
}

export interface ICategoryVideosResponse extends IPagination {
	category: ICategory
	videos: IVideo[]
}
