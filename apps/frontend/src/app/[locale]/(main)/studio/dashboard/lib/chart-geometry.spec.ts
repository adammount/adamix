import { describe, expect, it } from 'vitest'

import { getAxisTicks, getLinePath } from './chart-geometry'

describe('getAxisTicks', () => {
	it.each([
		[0, [4, 3, 2, 1, 0]],
		[4, [4, 3, 2, 1, 0]],
		[37, [40, 30, 20, 10, 0]],
		[950, [2000, 1500, 1000, 500, 0]]
	])('covers a peak of %i with round steps', (peak, ticks) => {
		expect(getAxisTicks(peak)).toEqual(ticks)
	})
})

describe('getLinePath', () => {
	it('maps values onto the canvas', () => {
		expect(getLinePath([0, 5, 10], 10, { width: 100, height: 50 })).toBe(
			'M0.0 50.0 L50.0 25.0 L100.0 0.0'
		)
	})
})
