const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:']

export function getSafeHref(href?: string) {
	if (!href || !URL.canParse(href)) return undefined
	return SAFE_PROTOCOLS.includes(new URL(href).protocol) ? href : undefined
}
