export function sortByOrder<T extends { id: string }>(
	items: T[],
	order: string[]
) {
	const positions = new Map(order.map((id, index) => [id, index]))
	const getPosition = ({ id }: T) => positions.get(id) ?? order.length

	return [...items].sort((a, b) => getPosition(a) - getPosition(b))
}
