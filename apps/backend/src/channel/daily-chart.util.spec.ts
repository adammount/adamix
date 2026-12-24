import { describe, expect, it } from 'vitest'
import { buildDailyChart, getChartStart } from './daily-chart.util'

const NOW = new Date('2026-03-01T15:30:00Z')

describe('daily chart', () => {
	it('starts at midnight and includes today', () => {
		expect(getChartStart(28, NOW).toISOString()).toBe(
			'2026-02-02T00:00:00.000Z'
		)
	})

	it('fills missing days with zeros', () => {
		const chart = buildDailyChart(
			[{ date: '2026-02-28', views: 7 }],
			getChartStart(3, NOW),
			3
		)

		expect(chart).toEqual([
			{ date: '2026-02-27', views: 0 },
			{ date: '2026-02-28', views: 7 },
			{ date: '2026-03-01', views: 0 }
		])
	})
})
