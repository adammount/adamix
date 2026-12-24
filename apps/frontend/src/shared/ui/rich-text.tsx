import parse, { type DOMNode, type HTMLReactParserOptions, domToReact } from 'html-react-parser'

import { getSafeHref } from '../lib/get-safe-href'

const ALLOWED_TAGS = ['p', 'br', 'div', 'span', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li']

const options: HTMLReactParserOptions = {
	replace(node) {
		if (!('name' in node) || !('attribs' in node)) return

		if (node.name === 'a') {
			return (
				<a
					href={getSafeHref(node.attribs.href)}
					target='_blank'
					rel='nofollow noopener noreferrer'
				>
					{domToReact(node.children as DOMNode[], options)}
				</a>
			)
		}

		if (!ALLOWED_TAGS.includes(node.name)) return <></>

		node.attribs = {}
	}
}

export function RichText({ html }: { html: string }) {
	return <>{parse(html, options)}</>
}
