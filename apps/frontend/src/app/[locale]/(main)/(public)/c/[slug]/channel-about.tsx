'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { SubscribeButton } from '@/features/subscribe'

import { ChannelAvatar, type IChannelDetail } from '@/entities/channel'

import { useFormat } from '@/shared/i18n/use-format'
import { stripHtmlWithBreak } from '@/shared/lib/strip-html'

const LONG_DESCRIPTION_LENGTH = 280

export function ChannelAbout({ channel }: { channel: IChannelDetail }) {
	const t = useTranslations()
	const format = useFormat()
	const [isExpanded, setIsExpanded] = useState(false)

	const description = channel.description
		? stripHtmlWithBreak(channel.description)
		: t('channel.noDescription')

	return (
		<div className='grid grid-cols-1 gap-[16rem] md:grid-cols-3 md:gap-[32rem]'>
			<div className='glass flex flex-col gap-[12rem] rounded-[24rem] px-[13rem] py-[17rem] backdrop-blur-[16rem] md:col-span-2 md:rounded-[40rem] md:p-[25rem]'>
				<div className='flex items-start justify-between'>
					<div className='flex items-center gap-[12rem]'>
						<ChannelAvatar channel={channel} />
						<div className='flex flex-col'>
							<span className='font-heading text-[18rem] text-white'>{channel.user.name}</span>
							<span className='text-[12rem] leading-[16rem] text-white-60'>
								{format.count('subscribers', channel._count.subscribers)}
							</span>
						</div>
					</div>
					<SubscribeButton slug={channel.slug} />
				</div>

				<div className='flex max-w-[672rem] flex-col items-start gap-[11rem]'>
					<p
						className={cn(
							'whitespace-pre-line text-[14rem] leading-[22rem] text-white-60',
							!isExpanded && 'line-clamp-3'
						)}
					>
						{description}
					</p>
					{description.length > LONG_DESCRIPTION_LENGTH && (
						<button
							type='button'
							aria-expanded={isExpanded}
							onClick={() => setIsExpanded(!isExpanded)}
							className='p-[4rem] text-[12rem] font-semibold uppercase text-accent'
						>
							{isExpanded ? t('common.showLess') : t('common.showMore')}
						</button>
					)}
				</div>
			</div>
		</div>
	)
}
