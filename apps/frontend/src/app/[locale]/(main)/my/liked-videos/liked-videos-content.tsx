'use client'

import { useTranslations } from 'next-intl'

import { userService } from '@/entities/user'
import { VideoRow, VideoRowSkeleton } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useFormat } from '@/shared/i18n/use-format'
import { uniqueById } from '@/shared/lib/unique-by-id'
import { AsideLayout } from '@/shared/ui/aside-layout'
import { EmptyState } from '@/shared/ui/empty-state'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'

import { LikedPlaylistAside } from './liked-playlist-aside'

const LIMIT = 30

export function LikedVideosContent() {
	const t = useTranslations()
	const format = useFormat()
	const { pages, totalCount, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.LIKED_VIDEOS,
		queryFn: page => userService.getLikedVideos({ page, limit: LIMIT })
	})

	const videos = uniqueById(pages.flatMap(page => page.videos))
	const isSettled = !query.isLoading && !query.isFetchingNextPage

	return (
		<AsideLayout
			title={t('nav.likedVideos')}
			aside={
				<LikedPlaylistAside
					count={totalCount}
					videos={videos}
				/>
			}
		>
			<div className='flex flex-col gap-[20rem]'>
				{videos.map(video => (
					<VideoRow
						key={video.id}
						video={video}
						caption={t('liked.likedOn', { date: format.fullDate(video.likedAt) })}
					/>
				))}

				{!isSettled && <VideoRowSkeleton count={3} />}

				{isSettled && !videos.length && (
					<EmptyState
						title={t('liked.empty')}
						description={t('liked.emptyText')}
					/>
				)}
			</div>
			<InfiniteScrollTrigger query={query} />
		</AsideLayout>
	)
}
