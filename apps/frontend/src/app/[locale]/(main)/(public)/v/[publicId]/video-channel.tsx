'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'

import { SubscribeButton } from '@/features/subscribe'

import { ChannelAvatar } from '@/entities/channel'
import type { ISingleVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { processHtmlContent } from '@/shared/lib/process-html-content'
import { RichText } from '@/shared/ui/rich-text'
import { VerifiedIcon } from '@/shared/ui/verified-icon'

const PREVIEW_PARAGRAPHS = 3
const HTML_TAG_PATTERN = /<[a-z]/i

export function VideoChannel({ video }: { video: ISingleVideo }) {
	const t = useTranslations()
	const format = useFormat()
	const { channel, description } = video
	const [isExpanded, setIsExpanded] = useState(false)

	const { preview, hasMore } = processHtmlContent(description, PREVIEW_PARAGRAPHS)

	return (
		<div className='flex flex-col gap-[12rem] rounded-[24rem] border border-white-15 bg-surface px-[13rem] py-[17rem] backdrop-blur-[16rem] md:rounded-[40rem] md:p-[25rem]'>
			<div className='flex items-start justify-between'>
				<Link
					href={PAGE.CHANNEL(channel.slug)}
					className='flex items-center gap-[12rem]'
				>
					<ChannelAvatar channel={channel} />
					<div className='flex flex-col'>
						<span className='flex items-center gap-[6rem] font-heading text-[18rem] text-white'>
							{channel.user?.name}
							{channel.isVerified && <VerifiedIcon className='size-[14rem]' />}
						</span>
						<span className='text-[12rem] leading-[16rem] text-white-60'>
							{format.count('subscribers', channel._count?.subscribers ?? 0)}
						</span>
					</div>
				</Link>
				<SubscribeButton slug={channel.slug} />
			</div>

			<div className='flex max-w-[672rem] flex-col items-start gap-[10rem] md:gap-[11rem]'>
				<div
					className={cn(
						'text-[12rem] leading-[18rem] text-white-60 md:text-[14rem] md:leading-[22rem] [&_a]:text-accent',
						!HTML_TAG_PATTERN.test(description) && 'whitespace-pre-line'
					)}
				>
					<RichText html={isExpanded ? description : preview} />
				</div>
				{hasMore && (
					<button
						type='button'
						aria-expanded={isExpanded}
						onClick={() => setIsExpanded(!isExpanded)}
						className='p-[4rem] text-[12rem] font-semibold uppercase text-accent'
					>
						{isExpanded ? t('common.hide') : t('common.showMore')}
					</button>
				)}
			</div>
		</div>
	)
}
