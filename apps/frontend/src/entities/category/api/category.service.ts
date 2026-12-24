import type { IVideoFilters } from '@/entities/video'

import { axiosClassic, getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type {
	ICategoryData,
	ICategoryVideosResponse,
	ICategoryWithPreview
} from '../model/category.types'

class CategoryService {
	private _CATEGORIES = '/categories'

	getAll() {
		return axiosClassic.get<ICategoryWithPreview[]>(this._CATEGORIES).then(getData)
	}

	getBySlug(slug: string, params?: IPaginationParams & IVideoFilters) {
		return axiosClassic
			.get<ICategoryVideosResponse>(`${this._CATEGORIES}/${slug}`, { params })
			.then(getData)
	}

	create(data: ICategoryData) {
		return instance.post(this._CATEGORIES, data)
	}

	update(id: string, data: ICategoryData) {
		return instance.patch(`${this._CATEGORIES}/${id}`, data)
	}

	delete(id: string) {
		return instance.delete(`${this._CATEGORIES}/${id}`)
	}
}

export const categoryService = new CategoryService()
