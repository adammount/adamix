import { axiosClassic, getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type { ISingleVideo, IVideoFilters, IVideosPagination } from '../model/video.types'

class VideoService {
	private _VIDEOS = '/videos'

	getAll(params?: IPaginationParams & IVideoFilters) {
		return axiosClassic.get<IVideosPagination>(this._VIDEOS, { params }).then(getData)
	}

	byPublicId(publicId: string) {
		return axiosClassic.get<ISingleVideo>(`${this._VIDEOS}/by-publicId/${publicId}`).then(getData)
	}

	byPublicIdForViewer(publicId: string) {
		return instance.get<ISingleVideo>(`${this._VIDEOS}/by-publicId/${publicId}`).then(getData)
	}

	byChannel(channelId: string, params?: IPaginationParams) {
		return axiosClassic
			.get<IVideosPagination>(`${this._VIDEOS}/by-channel/${channelId}`, { params })
			.then(getData)
	}

	getTrendingVideos(params?: IPaginationParams) {
		return axiosClassic.get<IVideosPagination>(`${this._VIDEOS}/trending`, { params }).then(getData)
	}

	getExploreVideos(params?: IPaginationParams) {
		return instance.get<IVideosPagination>(`${this._VIDEOS}/explore`, { params }).then(getData)
	}

	updateViews(publicId: string) {
		return axiosClassic.put(`${this._VIDEOS}/update-views-count/${publicId}`)
	}
}

export const videoService = new VideoService()
