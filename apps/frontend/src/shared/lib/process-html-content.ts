const PLAIN_TEXT_LIMIT = 150

interface IProcessedContent {
	preview: string
	hasMore: boolean
}

export function processHtmlContent(html: string, paragraphLimit: number): IProcessedContent {
	const paragraphs = html.split(/(?<=<\/p>)/i)

	if (/<\/p>/i.test(html)) {
		return {
			preview: paragraphs.slice(0, paragraphLimit).join(''),
			hasMore: paragraphs.slice(paragraphLimit).join('').trim().length > 0
		}
	}

	if (html.length <= PLAIN_TEXT_LIMIT) return { preview: html, hasMore: false }

	return { preview: `${html.slice(0, PLAIN_TEXT_LIMIT)}...`, hasMore: true }
}
