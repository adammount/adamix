const TICKS_COUNT = 5
const STEP_MULTIPLIERS = [1, 2, 5, 10]

export function getAxisTicks(maxValue: number) {
	const rawStep = Math.max(1, maxValue / (TICKS_COUNT - 1))
	const magnitude = 10 ** Math.floor(Math.log10(rawStep))
	const multiplier = STEP_MULTIPLIERS.find(item => item * magnitude >= rawStep) ?? 10
	const step = multiplier * magnitude

	return Array.from({ length: TICKS_COUNT }, (_, index) => step * (TICKS_COUNT - 1 - index))
}

interface ISize {
	width: number
	height: number
}

export function getLinePath(values: number[], maxValue: number, { width, height }: ISize) {
	const stepX = values.length > 1 ? width / (values.length - 1) : 0

	return values
		.map((value, index) => {
			const x = (index * stepX).toFixed(1)
			const y = (height - (value / maxValue) * height).toFixed(1)
			return `${index ? 'L' : 'M'}${x} ${y}`
		})
		.join(' ')
}
