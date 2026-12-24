import type { Metadata } from 'next'
import { type Messages, hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { routing } from './routing'

interface Props {
	params: Promise<{ locale: string }>
}

export async function getPageTranslations({ params }: Props) {
	const { locale } = await params

	return getTranslations({
		locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
		namespace: 'pages'
	})
}

export function createPageMetadata(title: keyof Messages['pages'], metadata: Metadata = {}) {
	return async function generateMetadata(props: Props): Promise<Metadata> {
		const t = await getPageTranslations(props)

		return { title: t(title), ...metadata }
	}
}
