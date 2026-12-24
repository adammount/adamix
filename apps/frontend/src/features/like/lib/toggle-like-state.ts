import type { ILikeState } from '@/entities/video'

export function toggleLikeState({ isLiked, likesCount }: ILikeState): ILikeState {
	return {
		isLiked: !isLiked,
		likesCount: Math.max(0, likesCount + (isLiked ? -1 : 1))
	}
}
