'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useEffectEvent, useRef } from 'react'

import type { IPaginatedQueryState } from '../api/use-paginated-query'

import { GlassButton } from './glass-button'

export function InfiniteScrollTrigger({ query }: { query: IPaginatedQueryState }) {
	const t = useTranslations()
	const { hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query
	const ref = useRef<HTMLDivElement>(null)

	const isActive = hasNextPage && !isFetchingNextPage && !isFetchNextPageError
	const handleReach = useEffectEvent(() => fetchNextPage())

	useEffect(() => {
		const node = ref.current
		if (!isActive || !node) return

		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) handleReach()
			},
			{ rootMargin: '400px' }
		)

		observer.observe(node)
		return () => observer.disconnect()
	}, [isActive])

	if (isFetchNextPageError && !isFetchingNextPage)
		return (
			<GlassButton
				variant='solid'
				className='mx-auto mt-[20rem]'
				onClick={fetchNextPage}
			>
				{t('common.loadMore')}
			</GlassButton>
		)

	return (
		<div
			ref={ref}
			aria-hidden='true'
		/>
	)
}
