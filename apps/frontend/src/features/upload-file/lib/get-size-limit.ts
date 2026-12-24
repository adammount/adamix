const MEGABYTE = 1024 * 1024
const GIGABYTE = 1024 * MEGABYTE

export function getSizeLimit(maxSize: number) {
	return maxSize >= GIGABYTE
		? { unit: 'gb', value: Math.round(maxSize / GIGABYTE) }
		: { unit: 'mb', value: Math.round(maxSize / MEGABYTE) }
}
