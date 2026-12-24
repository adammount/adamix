'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { channelService } from '@/entities/channel'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useFormat } from '@/shared/i18n/use-format'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeading } from '@/shared/ui/page-heading'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { AnalyticsChart } from './analytics-chart'
import { LatestVideo } from './latest-video'
import { RecentComments } from './recent-comments'
import { StatCard } from './stat-card'

export function DashboardContent() {
	const t = useTranslations()
	const format = useFormat()
	const { data: dashboard, isPending } = useQuery({
		queryKey: QUERY_KEYS.DASHBOARD,
		queryFn: () => channelService.getDashboard()
	})

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] font-bold md:text-[36rem]'>
				{t('channel.dashboard')}
			</PageHeading>

			{isPending ? (
				<SkeletonLoader
					count={1}
					className='h-[600rem] w-full rounded-[24rem] md:rounded-[40rem]'
				/>
			) : !dashboard ? (
				<EmptyState
					title={t('dashboard.unavailable')}
					description={t('dashboard.unavailableText')}
				/>
			) : (
				<div className='animate-fade-in flex flex-col gap-[12rem] md:flex-row md:items-start'>
					<div className='contents md:flex md:min-w-0 md:flex-1 md:flex-col md:gap-[12rem]'>
						<div className='order-1 grid grid-cols-1 gap-[12rem] md:order-none md:grid-cols-3'>
							<StatCard
								title={t('dashboard.subscribers')}
								value={format.number(dashboard.totalSubscribers)}
							/>
							<StatCard
								title={t('dashboard.recentViews')}
								value={format.number(dashboard.chart.reduce((sum, { views }) => sum + views, 0))}
							/>
							<StatCard
								title={t('dashboard.totalViews')}
								value={format.number(dashboard.totalViews)}
							/>
						</div>

						<div className='glass order-3 flex flex-col gap-[16rem] rounded-[24rem] px-[13rem] py-[17rem] md:order-none md:rounded-[40rem] md:p-[21rem]'>
							<h2 className='font-heading text-[18rem] font-bold text-white'>
								{t('dashboard.latest')}
							</h2>
							<LatestVideo dashboard={dashboard} />
						</div>
					</div>

					<div className='contents md:flex md:w-[300rem] md:shrink-0 md:flex-col md:gap-[12rem]'>
						<div className='order-2 flex flex-col gap-[16rem] rounded-[24rem] border border-white-15 bg-surface px-[13rem] py-[17rem] backdrop-blur-[8rem] md:order-none md:p-[21rem]'>
							<h2 className='font-heading text-[18rem] font-bold text-white-60'>
								{t('dashboard.analytics')}
							</h2>
							<AnalyticsChart points={dashboard.chart} />
							<div className='flex items-center justify-center gap-[4rem] text-[12rem] font-semibold text-white'>
								<span className='size-[8rem] rounded-full bg-secondary shadow-[0_0_8rem_0_var(--color-secondary)]' />
								{t('dashboard.views')}
							</div>
						</div>

						<div className='glass order-4 flex flex-col gap-[16rem] rounded-[24rem] px-[13rem] py-[17rem] md:order-none md:p-[21rem]'>
							<h2 className='font-heading text-[18rem] font-bold text-white'>
								{t('dashboard.recentComments')}
							</h2>
							<RecentComments comments={dashboard.recentComments} />
						</div>
					</div>
				</div>
			)}
		</section>
	)
}
