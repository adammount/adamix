'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { studioVideoService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { uniqueById } from '@/shared/lib/unique-by-id'
import { useDebouncedValue } from '@/shared/lib/use-debounced-value'
import { AsideSearch } from '@/shared/ui/aside-search'
import { EmptyState } from '@/shared/ui/empty-state'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { StudioVideoItem } from './studio-video-item'

const LIMIT = 8

export function StudioVideoList() {
	const t = useTranslations()
	const [searchTerm, setSearchTerm] = useState('')
	const term = useDebouncedValue(searchTerm.trim())

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.STUDIO_VIDEO_SEARCH(term),
		queryFn: page =>
			studioVideoService.getAll({ page, limit: LIMIT, searchTerm: term || undefined })
	})

	const videos = uniqueById(pages.flatMap(page => page.videos))
	const isSettled = !query.isLoading && !query.isFetchingNextPage

	return (
		<div className='flex flex-col gap-[12rem]'>
			<div className='md:w-[320rem]'>
				<AsideSearch
					label={t('studio.search')}
					placeholder={t('studio.searchPlaceholder')}
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</div>
			{videos.map(video => (
				<StudioVideoItem
					key={video.id}
					video={video}
				/>
			))}

			{!isSettled && (
				<SkeletonLoader
					count={3}
					className='h-[260rem] w-full rounded-[20rem] md:h-[140rem] md:rounded-[28rem]'
				/>
			)}
			{isSettled && !videos.length && (
				<EmptyState title={term ? t('common.nothingFound') : t('studio.noVideos')} />
			)}

			<InfiniteScrollTrigger query={query} />
		</div>
	)
}
