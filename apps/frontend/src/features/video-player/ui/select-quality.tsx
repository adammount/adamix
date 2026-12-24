'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'

import { type EnumVideoPlayerQuality, getAvailableQualities } from '@/entities/video'

import { useOutside } from '@/shared/lib/use-outside'

interface Props {
	currentValue: EnumVideoPlayerQuality
	onChange: (quality: EnumVideoPlayerQuality) => void
	maxResolution: EnumVideoPlayerQuality
}

export function SelectQuality({ currentValue, onChange, maxResolution }: Props) {
	const t = useTranslations()
	const { isShow, ref, setIsShow } = useOutside<HTMLDivElement>()

	const availableQualities = getAvailableQualities(maxResolution)

	return (
		<div
			className='relative'
			ref={ref}
		>
			<button
				type='button'
				onClick={() => setIsShow(!isShow)}
				title={t('player.quality', { quality: currentValue })}
				aria-label={t('player.quality', { quality: currentValue })}
				aria-expanded={isShow}
				className='text-[14rem] transition-fast hover-desktop:text-accent'
			>
				{currentValue}
			</button>

			<ul
				data-open={isShow}
				inert={!isShow}
				aria-label={t('player.videoQuality')}
				className='popover glass-strong absolute bottom-[32rem] right-0 z-10 flex flex-col gap-[8rem] rounded-[16rem] p-[12rem] [transform-origin:bottom]'
			>
				{availableQualities.map(quality => (
					<li key={quality}>
						<button
							type='button'
							aria-pressed={quality === currentValue}
							onClick={() => {
								onChange(quality)
								setIsShow(false)
							}}
							className={cn(
								'w-full rounded-[10rem] px-[10rem] py-[4rem] text-left text-[14rem] transition-fast',
								{
									'text-white-60 not-disabled:hover-desktop:bg-surface not-disabled:hover-desktop:text-white':
										quality !== currentValue,
									'text-accent': quality === currentValue
								}
							)}
							disabled={quality === currentValue}
						>
							{quality}
						</button>
					</li>
				))}
			</ul>
		</div>
	)
}
