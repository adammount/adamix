import { getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type { IVideoFormData } from '../model/studio-video.types'
import type { IStudioVideo, IStudioVideosPagination } from '../model/video.types'

class StudioVideoService {
	private _VIDEOS = '/studio/videos'

	getAll(params?: IPaginationParams) {
		return instance.get<IStudioVideosPagination>(this._VIDEOS, { params }).then(getData)
	}

	byId(id: string) {
		return instance.get<IStudioVideo>(`${this._VIDEOS}/${id}`).then(getData)
	}

	create(dto: IVideoFormData) {
		return instance.post(this._VIDEOS, dto)
	}

	update(id: string, dto: Partial<IVideoFormData>) {
		return instance.put(`${this._VIDEOS}/${id}`, dto)
	}

	delete(id: string) {
		return instance.delete(`${this._VIDEOS}/${id}`)
	}
}

export const studioVideoService = new StudioVideoService()
