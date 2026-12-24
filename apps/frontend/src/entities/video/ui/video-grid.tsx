import { useTranslations } from 'next-intl'

import type { IPaginatedQueryState } from '@/shared/api/use-paginated-query'
import { uniqueById } from '@/shared/lib/unique-by-id'
import { EmptyState } from '@/shared/ui/empty-state'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import type { IVideo } from '../model/video.types'

import { VideoCard } from './video-card'
import { VideoCardCompact } from './video-card-compact'

const VARIANTS = {
	card: {
		Card: VideoCard,
		grid: 'flex flex-wrap gap-[12rem] md:gap-[18rem]',
		skeleton: 'h-[280rem] w-full rounded-[20rem] md:h-[246rem] md:w-[278rem] md:rounded-[28rem]',
		skeletonCount: 8
	},
	compact: {
		Card: VideoCardCompact,
		grid: 'grid grid-cols-1 gap-[12rem] md:grid-cols-5 md:gap-[8rem]',
		skeleton: 'h-[280rem] rounded-[20rem] md:h-[202rem] md:rounded-[28rem]',
		skeletonCount: 5
	}
}

type Variant = keyof typeof VARIANTS

interface Props {
	videos: IVideo[]
	query: IPaginatedQueryState
	emptyTitle: string
	emptyDescription?: string
	variant?: Variant
}

export function VideoGridSkeleton({ variant = 'card' }: { variant?: Variant }) {
	const { grid, skeleton, skeletonCount } = VARIANTS[variant]

	return (
		<div className={grid}>
			<SkeletonLoader
				count={skeletonCount}
				className={skeleton}
			/>
		</div>
	)
}

export function VideoGrid({
	videos,
	query,
	emptyTitle,
	emptyDescription,
	variant = 'card'
}: Props) {
	const t = useTranslations()
	const { Card, grid, skeleton, skeletonCount } = VARIANTS[variant]

	if (query.isLoading) return <VideoGridSkeleton variant={variant} />

	if (!videos.length)
		return query.isError ? (
			<EmptyState
				title={t('catalog.loadFailed')}
				description={t('common.tryLater')}
			/>
		) : (
			<EmptyState
				title={emptyTitle}
				description={emptyDescription}
			/>
		)

	return (
		<div>
			<div className={grid}>
				{uniqueById(videos).map(video => (
					<Card
						key={video.id}
						video={video}
					/>
				))}
				{query.isFetchingNextPage && (
					<SkeletonLoader
						count={skeletonCount}
						className={skeleton}
					/>
				)}
			</div>
			<InfiniteScrollTrigger query={query} />
		</div>
	)
}
