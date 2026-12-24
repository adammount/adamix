import { getData, instance } from '@/shared/api/axios'

import type { ILikeState } from '../model/video.types'

class LikeService {
	private getUrl(videoId: string) {
		return `/videos/${videoId}/like`
	}

	getState(videoId: string) {
		return instance.get<ILikeState>(this.getUrl(videoId)).then(getData)
	}

	toggle(videoId: string) {
		return instance.put<ILikeState>(this.getUrl(videoId)).then(getData)
	}
}

export const likeService = new LikeService()
