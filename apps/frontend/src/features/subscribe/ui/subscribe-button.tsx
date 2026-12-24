'use client'

import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import { twMerge } from 'tailwind-merge'

import { useSubscription } from '../model/use-subscription'

interface Props {
	slug: string
	ownerContent?: ReactNode
	className?: string
}

export function SubscribeButton({ slug, ownerContent = null, className }: Props) {
	const t = useTranslations()
	const { isOwner, isSubscribed, isPending, toggleSubscription } = useSubscription(slug)

	if (isOwner) return ownerContent

	return (
		<button
			type='button'
			onClick={toggleSubscription}
			disabled={isPending}
			className={twMerge(
				isSubscribed ? 'glass-action' : 'primary-action',
				'h-[36rem] shrink-0 px-[16rem] py-0 text-[12rem] md:h-[44rem] md:px-[21rem] md:text-[14rem]',
				className
			)}
		>
			{isPending
				? t('common.wait')
				: isSubscribed
					? t('channel.subscribed')
					: t('channel.subscribe')}
		</button>
	)
}
