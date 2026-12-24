'use client'

import { useTranslations } from 'next-intl'

import { useAuth } from '@/entities/session'
import { VideoGrid, videoService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'

const LIMIT = 10

export function RecommendedList() {
	const t = useTranslations()
	const { isLoggedIn } = useAuth()

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.EXPLORE(isLoggedIn),
		queryFn: page => videoService.getExploreVideos({ page, limit: LIMIT })
	})

	return (
		<VideoGrid
			variant='compact'
			videos={pages.flatMap(({ videos }) => videos)}
			query={query}
			emptyTitle={t('catalog.noVideos')}
		/>
	)
}
