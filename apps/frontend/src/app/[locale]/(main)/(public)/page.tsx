import type { Metadata } from 'next'

import { videoService } from '@/entities/video'

import { SITE_NAME } from '@/shared/config/site'
import { getPageTranslations } from '@/shared/i18n/page-metadata'
import type { TPageLocaleProp } from '@/shared/types/page.types'

import { CategoryBannersSection } from './home/category-banners-section'
import { RecommendedSection } from './home/recommended-section'
import { TrendingSection } from './home/trending-section'

const TRENDING_LIMIT = 6

export const revalidate = 100

export async function generateMetadata(props: TPageLocaleProp): Promise<Metadata> {
	const t = await getPageTranslations(props)

	return {
		title: t('home'),
		description: t('homeDescription'),
		alternates: {
			canonical: '/'
		},
		openGraph: {
			type: 'website',
			url: '/',
			title: SITE_NAME
		}
	}
}

export default async function Home() {
	const trendingVideos = await videoService
		.getTrendingVideos({ page: 1, limit: TRENDING_LIMIT })
		.then(({ videos }) => videos)
		.catch(() => [])

	return (
		<div className='flex flex-col gap-[20rem] md:gap-[24rem]'>
			<TrendingSection videos={trendingVideos} />
			<CategoryBannersSection />
			<RecommendedSection />
		</div>
	)
}
