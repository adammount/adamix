import { describe, expect, it } from 'vitest'
import { getVideoFilter, getVideoOrder } from './video-filter.util'

const NOW = Date.UTC(2026, 0, 10)

describe('getVideoFilter', () => {
	it('returns an empty filter without parameters', () => {
		expect(getVideoFilter({}, NOW)).toEqual({})
	})

	it('combines duration, period and search', () => {
		const filter = getVideoFilter(
			{ searchTerm: 'mix', duration: 'short', uploaded: 'week' },
			NOW
		)

		expect(filter.duration).toEqual({ lt: 240 })
		expect(filter.createdAt).toEqual({ gte: new Date(Date.UTC(2026, 0, 3)) })
		expect(filter.OR).toHaveLength(4)
	})
})

describe('getVideoOrder', () => {
	it('sorts by newest by default', () => {
		expect(getVideoOrder()[0]).toEqual({ createdAt: 'desc' })
	})

	it('sorts by views for popular', () => {
		expect(getVideoOrder('popular')[0]).toEqual({ viewsCount: 'desc' })
	})
})
