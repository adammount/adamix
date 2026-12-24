'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { categoryService } from '@/entities/category'
import { type IVideosPagination, VideoGrid, videoService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { PageHeading } from '@/shared/ui/page-heading'

import { TrendingTabs } from './trending-tabs'

const LIMIT = 30

export function TrendingPageContent() {
	const t = useTranslations()
	const [activeCategory, setActiveCategory] = useState<string | null>(null)

	const { data: categories = [] } = useQuery({
		queryKey: QUERY_KEYS.CATEGORIES,
		queryFn: () => categoryService.getAll()
	})

	const { pages, query } = usePaginatedQuery<IVideosPagination>({
		queryKey: QUERY_KEYS.TRENDING(activeCategory),
		queryFn: page =>
			activeCategory
				? categoryService.getBySlug(activeCategory, { page, limit: LIMIT, sort: 'popular' })
				: videoService.getTrendingVideos({ page, limit: LIMIT })
	})

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<div className='flex flex-col gap-[20rem] md:gap-[16rem]'>
				<PageHeading className='text-[30rem] md:text-[36rem]'>{t('nav.trending')}</PageHeading>
				<TrendingTabs
					categories={categories}
					active={activeCategory}
					onChange={setActiveCategory}
				/>
			</div>
			<VideoGrid
				videos={pages.flatMap(({ videos }) => videos)}
				query={query}
				emptyTitle={t('catalog.nothingYet')}
			/>
		</section>
	)
}
