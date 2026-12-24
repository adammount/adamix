'use client'

import cn from 'clsx'
import { Heart } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { ISingleVideo } from '@/entities/video'

import { useFormat } from '@/shared/i18n/use-format'

import { useLike } from '../model/use-like'

export function LikeButton({ video }: { video: ISingleVideo }) {
	const t = useTranslations()
	const format = useFormat()
	const { isLiked, likesCount, toggleLike } = useLike(video)

	return (
		<button
			type='button'
			className='glass-pill h-[36rem] gap-[8rem] px-[17rem] text-[12rem] md:h-[44rem] md:px-[21rem] md:text-[14rem]'
			onClick={toggleLike}
			aria-pressed={isLiked}
			title={isLiked ? t('video.removeLike') : t('video.like')}
		>
			<Heart
				className={cn(
					'size-[14rem] md:size-[16rem]',
					isLiked ? 'fill-danger text-danger' : 'fill-transparent'
				)}
				aria-hidden='true'
			/>
			{format.count('likes', likesCount)}
		</button>
	)
}
