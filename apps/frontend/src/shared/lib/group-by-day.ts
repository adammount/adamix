import dayjs from 'dayjs'

export function groupByDay<T>(items: T[], getDate: (item: T) => string) {
	const groups: { date: string; items: T[] }[] = []

	for (const item of items) {
		const date = getDate(item)
		const lastGroup = groups[groups.length - 1]

		if (lastGroup && dayjs(lastGroup.date).isSame(date, 'day')) lastGroup.items.push(item)
		else groups.push({ date, items: [item] })
	}

	return groups
}
