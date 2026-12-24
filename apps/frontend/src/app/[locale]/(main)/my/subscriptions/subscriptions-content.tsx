'use client'

import { useTranslations } from 'next-intl'

import { SubscriptionCircle } from '@/entities/channel'
import { useProfile, userService } from '@/entities/user'
import { VideoGrid } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { PageHeading } from '@/shared/ui/page-heading'

const LIMIT = 30

export function SubscriptionsContent() {
	const t = useTranslations()
	const { profile } = useProfile()

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.SUBSCRIBED_VIDEOS,
		queryFn: page => userService.getSubscribedVideos({ page, limit: LIMIT })
	})

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<div className='flex flex-col gap-[20rem] md:gap-[16rem]'>
				<PageHeading className='text-[30rem] md:text-[36rem]'>{t('nav.subscriptions')}</PageHeading>
				{!!profile?.subscriptions.length && (
					<div className='-mx-[8rem] flex gap-[16rem] overflow-x-auto px-[8rem] py-[4rem] [scrollbar-width:none] md:mx-0 md:flex-wrap md:gap-[24rem] md:px-0 [&::-webkit-scrollbar]:hidden'>
						{profile.subscriptions.map(channel => (
							<SubscriptionCircle
								key={channel.id}
								channel={channel}
							/>
						))}
					</div>
				)}
			</div>

			<VideoGrid
				videos={pages.flatMap(({ videos }) => videos)}
				query={query}
				emptyTitle={t('subscriptions.empty')}
				emptyDescription={t('subscriptions.emptyText')}
			/>
		</section>
	)
}
