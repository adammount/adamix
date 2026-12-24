import { type QueryKey, useInfiniteQuery } from '@tanstack/react-query'

import type { IPagination } from '../types/pagination.types'

interface IOptions<TPage extends IPagination> {
	queryKey: QueryKey
	queryFn: (page: number) => Promise<TPage>
	enabled?: boolean
}

export interface IPaginatedQueryState {
	isLoading: boolean
	isError: boolean
	isFetchingNextPage: boolean
	isFetchNextPageError: boolean
	hasNextPage: boolean
	fetchNextPage: () => void
}

export function usePaginatedQuery<TPage extends IPagination>({
	queryKey,
	queryFn,
	enabled
}: IOptions<TPage>) {
	const {
		data,
		isLoading,
		isError,
		isFetchingNextPage,
		isFetchNextPageError,
		hasNextPage,
		fetchNextPage
	} = useInfiniteQuery({
		queryKey,
		queryFn: ({ pageParam }) => queryFn(pageParam),
		initialPageParam: 1,
		getNextPageParam: ({ page, totalPages }) => (page < totalPages ? page + 1 : undefined),
		enabled
	})

	const query: IPaginatedQueryState = {
		isLoading,
		isError,
		isFetchingNextPage,
		isFetchNextPageError,
		hasNextPage,
		fetchNextPage
	}

	return {
		pages: data?.pages ?? [],
		totalCount: data?.pages[0]?.totalCount ?? 0,
		query
	}
}
