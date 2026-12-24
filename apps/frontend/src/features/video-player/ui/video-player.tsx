'use client'

import { Lightbulb, LightbulbOff, Maximize, Pause, Play, RectangleHorizontal } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { EnumVideoPlayerQuality, getVideoUrl } from '@/entities/video'

import { transformDuration } from '@/shared/lib/transform-duration'

import { type IVideoPlayerProps, useVideoPlayer } from '../model/use-video-player'

import { PlayerProgressBar } from './player-progress-bar'
import { SelectQuality } from './select-quality'
import { VolumeControl } from './volume-control'

export function VideoPlayer(props: IVideoPlayerProps) {
	const t = useTranslations()
	const { fileName, maxResolution, toggleTheaterMode } = props
	const { fn, initialUrl, playerRef, bgRef, containerRef, state } = useVideoPlayer(props)

	const playPauseLabel = state.isPlaying ? t('player.pause') : t('player.play')
	const lightingLabel = state.isLightingMode ? t('player.lightOff') : t('player.lightOn')

	return (
		<div
			ref={containerRef}
			className='relative bg-surface backdrop-blur-[16rem] md:rounded-[40rem] md:border md:border-white-15'
		>
			{state.isLightingMode && (
				<video
					ref={bgRef}
					aria-hidden='true'
					className='pointer-events-none absolute inset-0 -z-[1] size-full scale-105 object-cover opacity-70 blur-[80rem] saturate-200 filter'
					src={getVideoUrl(EnumVideoPlayerQuality['360p'], fileName)}
					muted
					playsInline
				>
					<track kind='captions' />
				</video>
			)}

			<video
				ref={playerRef}
				className='relative z-[1] aspect-video w-full overflow-hidden md:rounded-[40rem]'
				controls={false}
				src={initialUrl}
				preload='metadata'
				playsInline
			>
				<track kind='captions' />
			</video>

			<div className='absolute bottom-0 left-0 right-0 z-[2] flex flex-col gap-[16rem] p-[12rem] md:p-[24rem]'>
				<PlayerProgressBar
					currentTime={state.currentTime}
					duration={state.videoTime}
					progress={state.progress}
					buffered={state.buffered}
					onSeek={fn.seek}
				/>

				<div className='flex items-center justify-between'>
					<div className='flex items-center gap-[8rem] md:gap-[12rem]'>
						<button
							type='button'
							onClick={fn.togglePlayPause}
							title={playPauseLabel}
							aria-label={playPauseLabel}
							className='transition-fast hover-desktop:text-accent'
						>
							{state.isPlaying ? (
								<Pause
									className='size-[20rem]'
									aria-hidden='true'
								/>
							) : (
								<Play
									className='size-[20rem]'
									aria-hidden='true'
								/>
							)}
						</button>
						<VolumeControl
							changeVolume={fn.changeVolume}
							toggleMute={fn.toggleMute}
							value={state.volume}
							isMuted={state.isMuted}
						/>
						<span className='text-[12rem] text-white-60'>
							{transformDuration(state.currentTime)} / {transformDuration(state.videoTime)}
						</span>
					</div>

					<div className='flex items-center gap-[12rem]'>
						<SelectQuality
							currentValue={state.quality}
							onChange={fn.changeQuality}
							maxResolution={maxResolution}
						/>
						<button
							type='button'
							className='transition-fast hover-desktop:text-accent'
							onClick={fn.toggleLightingMode}
							title={lightingLabel}
							aria-label={lightingLabel}
						>
							{state.isLightingMode ? (
								<Lightbulb
									className='size-[20rem]'
									aria-hidden='true'
								/>
							) : (
								<LightbulbOff
									className='size-[20rem]'
									aria-hidden='true'
								/>
							)}
						</button>
						<button
							type='button'
							className='hidden transition-fast hover-desktop:text-accent md:block'
							onClick={toggleTheaterMode}
							title={t('player.theater')}
							aria-label={t('player.toggleTheater')}
						>
							<RectangleHorizontal
								className='size-[20rem]'
								aria-hidden='true'
							/>
						</button>
						<button
							type='button'
							onClick={fn.toggleFullScreen}
							title={t('player.fullscreen')}
							aria-label={t('player.toggleFullscreen')}
							className='transition-fast hover-desktop:text-accent'
						>
							<Maximize
								className='size-[20rem]'
								aria-hidden='true'
							/>
						</button>
					</div>
				</div>
			</div>
		</div>
	)
}
