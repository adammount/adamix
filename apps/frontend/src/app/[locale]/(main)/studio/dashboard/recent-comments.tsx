import { useTranslations } from 'next-intl'

import type { IComment } from '@/entities/comment'

import { useFormat } from '@/shared/i18n/use-format'
import { getAvatarUrl } from '@/shared/lib/get-placeholder-image'
import { Avatar } from '@/shared/ui/avatar'

type DashboardComment = Pick<IComment, 'id' | 'text' | 'createdAt' | 'user'>

export function RecentComments({ comments }: { comments: DashboardComment[] }) {
	const t = useTranslations()
	const format = useFormat()
	if (!comments.length)
		return <p className='text-[14rem] text-white-60'>{t('dashboard.noComments')}</p>

	return (
		<ul className='flex flex-col gap-[16rem]'>
			{comments.map(({ id, text, createdAt, user }) => (
				<li
					key={id}
					className='flex items-start gap-[12rem]'
				>
					<Avatar
						src={getAvatarUrl(user.channel?.avatarUrl, id, 84)}
						size={42}
					/>
					<div className='flex min-w-0 flex-1 flex-col gap-[2rem]'>
						<div className='flex w-full items-baseline justify-between gap-[8rem]'>
							<span className='line-clamp-1 text-[14rem] font-bold text-white'>
								{user.name || t('common.anonymous')}
							</span>
							<span className='shrink-0 text-[12rem] leading-[16rem] font-bold text-white-60'>
								{format.relativeDate(createdAt)}
							</span>
						</div>
						<p className='line-clamp-2 text-[14rem] font-bold leading-[22rem] text-white-60'>
							{text}
						</p>
					</div>
				</li>
			))}
		</ul>
	)
}
