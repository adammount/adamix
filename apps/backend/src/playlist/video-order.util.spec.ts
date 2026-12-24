import { describe, expect, it } from 'vitest'
import { sortByOrder } from './video-order.util'

describe('sortByOrder', () => {
	it('follows the saved order and puts new items last', () => {
		const items = ['new', 'a', 'b', 'newer'].map(id => ({ id }))

		expect(sortByOrder(items, ['b', 'a']).map(({ id }) => id)).toEqual([
			'b',
			'a',
			'new',
			'newer'
		])
	})
})
