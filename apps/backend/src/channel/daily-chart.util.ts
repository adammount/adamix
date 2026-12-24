export interface IChartPoint {
	date: string
	views: number
}

const DAY_MS = 24 * 60 * 60 * 1000

export function getChartStart(days: number, now = new Date()) {
	const today = Date.UTC(
		now.getUTCFullYear(),
		now.getUTCMonth(),
		now.getUTCDate()
	)
	return new Date(today - (days - 1) * DAY_MS)
}

export function buildDailyChart(
	rows: IChartPoint[],
	start: Date,
	days: number
): IChartPoint[] {
	const viewsByDate = new Map(rows.map(row => [row.date, row.views]))

	return Array.from({ length: days }, (_, index) => {
		const date = new Date(start.getTime() + index * DAY_MS)
			.toISOString()
			.slice(0, 10)
		return { date, views: viewsByDate.get(date) ?? 0 }
	})
}
