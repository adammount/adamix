import { describe, expect, it } from 'vitest'

import { clampTime, getBufferedPercent, getResumePosition } from './video-time'

describe('video time', () => {
	it('stays within the video', () => {
		expect(clampTime(-5, 100)).toBe(0)
		expect(clampTime(105, 100)).toBe(100)
		expect(clampTime(10, NaN)).toBe(0)
	})

	it('handles a video without buffered data', () => {
		const buffered = { length: 0, start: () => 0, end: () => 0 }
		expect(getBufferedPercent({ buffered, duration: 10 })).toBe(0)
		expect(
			getBufferedPercent({ buffered: { ...buffered, length: 1, end: () => 5 }, duration: 10 })
		).toBe(50)
	})
})

describe('getResumePosition', () => {
	it('keeps whole seconds', () => {
		expect(getResumePosition(42.7, 100)).toBe(42)
	})

	it('starts over after the video is finished', () => {
		expect(getResumePosition(97, 100)).toBe(0)
	})

	it('works before the duration is known', () => {
		expect(getResumePosition(10, Number.NaN)).toBe(10)
	})
})
