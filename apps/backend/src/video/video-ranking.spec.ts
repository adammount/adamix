import { describe, expect, it } from 'vitest'
import { getEngagementScore } from './engagement.util'
import { extractTitleWords } from './title-words.util'

const NOW = Date.UTC(2026, 0, 10)
const createVideo = (hoursAgo: number, viewsCount = 100, likes = 0) => ({
	viewsCount,
	createdAt: new Date(NOW - hoursAgo * 60 * 60 * 1000),
	_count: { likes, comments: 0 }
})

describe('getEngagementScore', () => {
	it('prefers newer videos with equal engagement', () => {
		expect(getEngagementScore(createVideo(1), NOW)).toBeGreaterThan(
			getEngagementScore(createVideo(48), NOW)
		)
	})

	it('counts likes on top of views', () => {
		expect(getEngagementScore(createVideo(1, 100, 10), NOW)).toBeGreaterThan(
			getEngagementScore(createVideo(1), NOW)
		)
	})
})

describe('extractTitleWords', () => {
	it('returns unique lowercase words without short ones', () => {
		expect(
			extractTitleWords('How to Learn React', 'React  in 5 hours')
		).toEqual(['how', 'learn', 'react', 'hours'])
	})
})
