'use client'

import { useTranslations } from 'next-intl'

import { commentService } from '@/entities/comment'
import type { ISingleVideo } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { uniqueById } from '@/shared/lib/unique-by-id'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { CommentForm } from './comment-form'
import { CommentItem } from './comment-item'

const LIMIT = 20

export function Comments({ video }: { video: ISingleVideo }) {
	const t = useTranslations()
	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.COMMENTS(video.id),
		queryFn: page => commentService.byVideo(video.publicId, { page, limit: LIMIT })
	})

	const comments = uniqueById(pages.flatMap(page => page.comments))

	return (
		<section className='flex flex-col gap-[16rem] pb-[12rem] md:pb-0'>
			<h2 className='font-heading text-[18rem] text-white/80'>{t('comments.title')}</h2>

			<CommentForm videoId={video.id} />

			<ul className='flex flex-col gap-[16rem]'>
				{comments.map(comment => (
					<CommentItem
						key={comment.id}
						comment={comment}
						videoOwnerId={video.channel.user?.id}
					/>
				))}
			</ul>

			{(query.isLoading || query.isFetchingNextPage) && (
				<SkeletonLoader
					count={3}
					className='h-[48rem] w-full rounded-[16rem]'
				/>
			)}
			{query.isError && !comments.length && (
				<p className='text-[12rem] text-white-60'>{t('comments.loadFailed')}</p>
			)}
			<InfiniteScrollTrigger query={query} />
		</section>
	)
}
