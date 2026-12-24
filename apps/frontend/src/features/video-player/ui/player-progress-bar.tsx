import cn from 'clsx'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { transformDuration } from '@/shared/lib/transform-duration'

interface Props {
	currentTime: number
	duration: number
	progress: number
	buffered: number
	onSeek: (time: number) => void
}

export function PlayerProgressBar({ currentTime, progress, duration, buffered, onSeek }: Props) {
	const t = useTranslations()
	const [isDragging, setIsDragging] = useState(false)

	const stopDragging = () => setIsDragging(false)

	return (
		<div className='focus-ring-within relative h-[4rem] w-full rounded-full bg-white-15'>
			<div
				className='absolute left-0 top-0 h-full rounded-full bg-white-40'
				style={{ width: `${buffered}%` }}
			/>
			<div
				className='absolute left-0 top-0 h-full rounded-full bg-accent'
				style={{ width: `${progress}%` }}
			/>
			<div
				aria-hidden='true'
				className={cn(
					'absolute -top-[28rem] text-[16rem] text-white transition-opacity duration-700',
					isDragging ? 'opacity-100' : 'opacity-0'
				)}
				style={{ left: `calc(${progress}% - 20rem)` }}
			>
				{transformDuration(currentTime)}
			</div>
			<input
				type='range'
				aria-label={t('player.seek')}
				aria-valuetext={t('player.position', {
					current: transformDuration(currentTime),
					total: transformDuration(duration)
				})}
				min={0}
				max={duration || 1}
				value={currentTime}
				onChange={event => onSeek(Number(event.target.value))}
				onPointerDown={() => setIsDragging(true)}
				onPointerUp={stopDragging}
				onPointerCancel={stopDragging}
				className='absolute inset-x-0 top-1/2 h-[24rem] w-full -translate-y-1/2 cursor-pointer appearance-none opacity-0'
			/>
		</div>
	)
}
