'use client'

import { useTranslations } from 'next-intl'

import { categoryService } from '@/entities/category'
import { VideoGrid } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'

const LIMIT = 30

export function CategoryVideos({ slug }: { slug: string }) {
	const t = useTranslations()
	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.CATEGORY_VIDEOS(slug),
		queryFn: page => categoryService.getBySlug(slug, { page, limit: LIMIT })
	})

	return (
		<VideoGrid
			variant='compact'
			videos={pages.flatMap(({ videos }) => videos)}
			query={query}
			emptyTitle={t('catalog.emptyCategory')}
		/>
	)
}
