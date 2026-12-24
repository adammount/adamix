'use client'

import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { VideoRow, VideoRowSkeleton } from '@/entities/video'

import { useFormat } from '@/shared/i18n/use-format'
import { groupByDay } from '@/shared/lib/group-by-day'
import { AsideLayout } from '@/shared/ui/aside-layout'
import { EmptyState } from '@/shared/ui/empty-state'
import { InfiniteScrollTrigger } from '@/shared/ui/infinite-scroll-trigger'

import { HistoryControlsAside } from './history-controls-aside'
import { useWatchHistory } from './use-watch-history'

export function HistoryContent() {
	const t = useTranslations()
	const format = useFormat()
	const { history, totalCount, query, clearHistory, isClearing, removeVideo } = useWatchHistory()
	const [searchTerm, setSearchTerm] = useState('')

	const term = searchTerm.trim().toLowerCase()
	const filteredHistory = history.filter(({ video }) => video.title.toLowerCase().includes(term))
	const groups = groupByDay(filteredHistory, item => item.watchedAt)

	const isSettled = !query.isLoading && !query.isFetchingNextPage

	return (
		<AsideLayout
			title={t('nav.history')}
			aside={
				<HistoryControlsAside
					count={totalCount}
					searchTerm={searchTerm}
					onSearch={setSearchTerm}
					onClear={clearHistory}
					isClearing={isClearing}
				/>
			}
		>
			<div className='flex flex-col gap-[20rem]'>
				{groups.map(({ date, items }) => (
					<section
						key={date}
						className='flex flex-col gap-[20rem]'
					>
						<h2 className='font-heading text-[18rem] text-white/80'>{format.day(date)}</h2>
						{items.map(item => (
							<div
								key={item.id}
								className='relative md:pr-[48rem]'
							>
								<VideoRow video={item.video} />
								<button
									type='button'
									onClick={() => removeVideo(item.video.id)}
									title={t('history.remove')}
									aria-label={t('history.removeVideo', { title: item.video.title })}
									className='glass-icon-btn backdrop-blur-[8rem] absolute right-[16rem] top-[16rem] text-white-60 hover-desktop:text-white md:right-0 md:top-1/2 md:-translate-y-1/2'
								>
									<X
										className='size-[16rem]'
										aria-hidden='true'
									/>
								</button>
							</div>
						))}
					</section>
				))}

				{!isSettled && <VideoRowSkeleton count={3} />}

				{isSettled && !groups.length && (
					<EmptyState
						title={term ? t('common.nothingFound') : t('history.empty')}
						description={term ? t('common.tryAnotherQuery') : t('history.emptyText')}
					/>
				)}
			</div>
			<InfiniteScrollTrigger query={query} />
		</AsideLayout>
	)
}
