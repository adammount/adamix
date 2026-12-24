export function moveItem<T>(items: T[], from: number, to: number) {
	const result = [...items]
	result.splice(to, 0, ...result.splice(from, 1))
	return result
}
