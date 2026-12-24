'use client'

import { useTranslations } from 'next-intl'

import { VideoGrid, videoService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'

const LIMIT = 30

export function ChannelVideosTab({ channelId }: { channelId: string }) {
	const t = useTranslations()
	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.CHANNEL_VIDEOS(channelId),
		queryFn: page => videoService.byChannel(channelId, { page, limit: LIMIT })
	})

	return (
		<VideoGrid
			videos={pages.flatMap(({ videos }) => videos)}
			query={query}
			emptyTitle={t('channel.noVideos')}
		/>
	)
}
