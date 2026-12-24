import type { ILikedVideosResponse, IVideosPagination } from '@/entities/video'

import { getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type { IProfileUpdate } from '../model/update-profile.types'
import type { IProfile } from '../model/user.types'

class UserService {
	private _USERS = '/users'

	getProfile() {
		return instance.get<IProfile>(`${this._USERS}/profile`).then(getData)
	}

	getLikedVideos(params?: IPaginationParams) {
		return instance
			.get<ILikedVideosResponse>(`${this._USERS}/liked-videos`, { params })
			.then(getData)
	}

	getSubscribedVideos(params?: IPaginationParams) {
		return instance
			.get<IVideosPagination>(`${this._USERS}/subscribed-videos`, { params })
			.then(getData)
	}

	updateProfile(data: IProfileUpdate) {
		return instance.put<IProfile>(`${this._USERS}/profile`, data).then(getData)
	}

	deleteAccount(password: string) {
		return instance.delete(`${this._USERS}/profile`, { data: { password } })
	}
}

export const userService = new UserService()
