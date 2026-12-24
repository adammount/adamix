import type { ReactNode } from 'react'

import type { IPaginatedQueryState } from '@/shared/api/use-paginated-query'
import { EmptyState } from '@/shared/ui/empty-state'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

interface Props {
	query: IPaginatedQueryState
	isEmpty: boolean
	emptyTitle: string
	children: ReactNode
}

export function AdminList({ query, isEmpty, emptyTitle, children }: Props) {
	const isPending = query.isLoading || query.isFetchingNextPage

	return (
		<>
			{isEmpty && !isPending ? (
				<EmptyState title={emptyTitle} />
			) : (
				<ul className='flex flex-col gap-[12rem]'>{children}</ul>
			)}
			{isPending && (
				<SkeletonLoader
					count={3}
					className='h-[88rem] rounded-[28rem]'
				/>
			)}
			<InfiniteScrollTrigger query={query} />
		</>
	)
}
