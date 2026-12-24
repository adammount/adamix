import { getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type {
	IAdminOverview,
	IAdminUserUpdate,
	IAdminUsersPage,
	IAdminVideosPage,
	IFeedbackPage,
	IReportsPage
} from './admin.types'

class AdminService {
	private _ADMIN = '/admin'

	getOverview() {
		return instance.get<IAdminOverview>(`${this._ADMIN}/overview`).then(getData)
	}

	getUsers(params: IPaginationParams) {
		return instance.get<IAdminUsersPage>(`${this._ADMIN}/users`, { params }).then(getData)
	}

	updateUser(id: string, data: IAdminUserUpdate) {
		return instance.patch(`${this._ADMIN}/users/${id}`, data)
	}

	getVideos(params: IPaginationParams) {
		return instance.get<IAdminVideosPage>(`${this._ADMIN}/videos`, { params }).then(getData)
	}

	setVideoBlocked(id: string, isBlocked: boolean) {
		return instance.patch(`${this._ADMIN}/videos/${id}`, { isBlocked })
	}

	deleteVideo(id: string) {
		return instance.delete(`${this._ADMIN}/videos/${id}`)
	}

	deleteComment(id: string) {
		return instance.delete(`${this._ADMIN}/comments/${id}`)
	}

	getReports(params: IPaginationParams) {
		return instance.get<IReportsPage>(`${this._ADMIN}/reports`, { params }).then(getData)
	}

	dismissReport(id: string) {
		return instance.delete(`${this._ADMIN}/reports/${id}`)
	}

	getFeedback(params: IPaginationParams) {
		return instance.get<IFeedbackPage>(`${this._ADMIN}/feedback`, { params }).then(getData)
	}

	deleteFeedback(id: string) {
		return instance.delete(`${this._ADMIN}/feedback/${id}`)
	}
}

export const adminService = new AdminService()
