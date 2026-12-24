import type { Metadata } from 'next'

import { PAGE } from '@/shared/config/public-page'
import { getPageTranslations } from '@/shared/i18n/page-metadata'
import type { TPageLocaleProp } from '@/shared/types/page.types'

import { TrendingPageContent } from './trending-page-content'

export async function generateMetadata(props: TPageLocaleProp): Promise<Metadata> {
	const t = await getPageTranslations(props)

	return {
		title: t('trending'),
		description: t('trendingDescription'),
		alternates: {
			canonical: PAGE.TRENDING
		},
		openGraph: {
			type: 'website',
			url: PAGE.TRENDING,
			title: t('trending')
		}
	}
}

export default function TrendingPage() {
	return <TrendingPageContent />
}
