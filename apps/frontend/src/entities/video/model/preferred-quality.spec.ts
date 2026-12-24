import { describe, expect, it } from 'vitest'

import { getPreferredQuality } from './preferred-quality'
import { EnumVideoPlayerQuality as Quality } from './video-qualities'

describe('getPreferredQuality', () => {
	it('uses the best quality without preferences', () => {
		expect(getPreferredQuality(Quality['4K'])).toBe('4K')
	})

	it('limits the quality by the setting', () => {
		const preferences = { defaultQuality: Quality['720p'], dataSaver: false }

		expect(getPreferredQuality(Quality['4K'], preferences)).toBe('720p')
		expect(getPreferredQuality(Quality['480p'], preferences)).toBe('480p')
	})

	it('caps the quality in data saver mode', () => {
		const preferences = { defaultQuality: Quality['1080p'], dataSaver: true }

		expect(getPreferredQuality(Quality['1080p'], preferences)).toBe('480p')
		expect(getPreferredQuality(Quality['360p'], preferences)).toBe('360p')
	})
})
