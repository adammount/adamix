import { expect, it } from 'vitest'

import { toggleLikeState } from './toggle-like-state'

it('toggles the like and its counter', () => {
	const liked = toggleLikeState({ isLiked: false, likesCount: 3 })

	expect(liked).toEqual({ isLiked: true, likesCount: 4 })
	expect(toggleLikeState(liked)).toEqual({ isLiked: false, likesCount: 3 })
	expect(toggleLikeState({ isLiked: true, likesCount: 0 }).likesCount).toBe(0)
})
