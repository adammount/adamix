const MIN_WORD_LENGTH = 3

export function extractTitleWords(...titles: string[]) {
	const words = titles
		.flatMap(title => title.toLowerCase().split(/\s+/))
		.filter(word => word.length >= MIN_WORD_LENGTH)

	return [...new Set(words)]
}
