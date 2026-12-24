import { Volume1, Volume2, VolumeX } from 'lucide-react'
import { useTranslations } from 'next-intl'

import styles from './volume-control.module.scss'

interface Props {
	value: number
	isMuted: boolean
	changeVolume: (value: number) => void
	toggleMute: () => void
}

export function VolumeControl({ changeVolume, isMuted, toggleMute, value }: Props) {
	const t = useTranslations()
	const level = isMuted ? 0 : value

	return (
		<div className='flex items-center gap-[8rem]'>
			<button
				type='button'
				onClick={toggleMute}
				title={isMuted ? t('player.unmute') : t('player.mute')}
				aria-label={isMuted ? t('player.unmute') : t('player.mute')}
				className='transition-fast hover-desktop:text-accent'
			>
				{isMuted ? (
					<VolumeX
						className='size-[20rem]'
						aria-hidden='true'
					/>
				) : value < 0.4 ? (
					<Volume1
						className='size-[20rem]'
						aria-hidden='true'
					/>
				) : (
					<Volume2
						className='size-[20rem]'
						aria-hidden='true'
					/>
				)}
			</button>
			<input
				type='range'
				min='0'
				max='1'
				step='0.05'
				value={level}
				onChange={e => changeVolume(parseFloat(e.target.value))}
				aria-label={t('player.volume')}
				className={styles.slider}
				style={{
					background: `linear-gradient(to right, var(--color-accent) ${level * 100}%, var(--color-white-15) ${level * 100}%)`
				}}
			/>
		</div>
	)
}
