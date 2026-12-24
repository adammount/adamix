'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { categoryService } from '@/entities/category'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { CategoryBanner } from './category-banner'

const FEATURED_SLUGS = ['music', 'gaming', 'news', 'movies']

export function CategoryBannersSection() {
	const t = useTranslations()
	const { data = [], isLoading } = useQuery({
		queryKey: QUERY_KEYS.CATEGORIES,
		queryFn: () => categoryService.getAll()
	})

	const categories = FEATURED_SLUGS.flatMap(slug => data.filter(category => category.slug === slug))

	return (
		<section aria-label={t('catalog.categories')}>
			<div className='-mx-[8rem] flex snap-x snap-mandatory gap-[12rem] overflow-x-auto px-[8rem] scroll-px-[8rem] [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-[16rem] md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden'>
				{isLoading ? (
					<SkeletonLoader
						count={4}
						className='h-[172rem] w-[286rem] shrink-0 snap-start rounded-[32rem] md:w-auto'
					/>
				) : (
					categories.map(category => (
						<CategoryBanner
							key={category.id}
							category={category}
						/>
					))
				)}
			</div>
		</section>
	)
}
