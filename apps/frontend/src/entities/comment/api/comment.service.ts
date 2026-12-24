import { getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type { ICommentData, ICommentUpdateData, ICommentsResponse } from '../model/comment.types'

class CommentService {
	private _COMMENTS = '/comments'

	byVideo(publicId: string, params?: IPaginationParams) {
		return instance
			.get<ICommentsResponse>(`${this._COMMENTS}/by-video/${publicId}`, { params })
			.then(getData)
	}

	create(data: ICommentData) {
		return instance.post(this._COMMENTS, data)
	}

	update(id: string, data: ICommentUpdateData) {
		return instance.put(`${this._COMMENTS}/${id}`, data)
	}

	toggleLike(id: string) {
		return instance.put(`${this._COMMENTS}/${id}/like`)
	}

	delete(id: string) {
		return instance.delete(`${this._COMMENTS}/${id}`)
	}
}

export const commentService = new CommentService()
