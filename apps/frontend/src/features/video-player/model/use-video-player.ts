import { useRef, useState } from 'react'

import type { EnumVideoPlayerQuality } from '@/entities/video'

import { useAmbientSync } from './use-ambient-sync'
import { useAutoPlay } from './use-auto-play'
import { useFullScreen } from './use-full-screen'
import { usePlayPause } from './use-play-pause'
import { useVideoEnded } from './use-video-ended'
import { useVideoHotkeys } from './use-video-hotkeys'
import { useVideoProgress } from './use-video-progress'
import { useVideoQuality } from './use-video-quality'
import { useVideoVolume } from './use-video-volume'
import { useWatchPosition } from './use-watch-position'

export interface IVideoPlayerProps {
	fileName: string
	toggleTheaterMode: () => void
	maxResolution: EnumVideoPlayerQuality
	onEnded?: () => void
	shouldAutoPlay?: boolean
	preferredQuality?: EnumVideoPlayerQuality
	startTime?: number
	onPositionChange?: (seconds: number) => void
}

export function useVideoPlayer({
	fileName,
	toggleTheaterMode,
	maxResolution,
	onEnded,
	shouldAutoPlay = false,
	preferredQuality = maxResolution,
	startTime,
	onPositionChange
}: IVideoPlayerProps) {
	const playerRef = useRef<HTMLVideoElement>(null)
	const bgRef = useRef<HTMLVideoElement>(null)
	const containerRef = useRef<HTMLDivElement>(null)

	const [isLightingMode, setIsLightingMode] = useState(true)

	const { isPlaying, togglePlayPause } = usePlayPause(playerRef)
	const { currentTime, progress, videoTime, buffered, seek, skipTime } = useVideoProgress(playerRef)
	const { quality, initialUrl, changeQuality } = useVideoQuality(playerRef, {
		fileName,
		preferredQuality
	})
	const { volume, isMuted, changeVolume, toggleMute } = useVideoVolume(playerRef)
	const { toggleFullScreen } = useFullScreen(containerRef, playerRef)

	useWatchPosition(playerRef, { startTime, onPositionChange })
	useVideoEnded(playerRef, onEnded)
	useAutoPlay(playerRef, shouldAutoPlay)
	useAmbientSync(playerRef, bgRef, { isLightingMode, isPlaying })
	useVideoHotkeys({
		volume,
		togglePlayPause,
		toggleFullScreen,
		toggleMute,
		toggleTheaterMode,
		changeVolume,
		skipTime
	})

	return {
		state: {
			isPlaying,
			progress,
			currentTime,
			videoTime,
			quality,
			isMuted,
			volume,
			isLightingMode,
			buffered
		},
		fn: {
			togglePlayPause,
			changeQuality,
			toggleFullScreen,
			changeVolume,
			toggleMute,
			seek,
			toggleLightingMode: () => setIsLightingMode(!isLightingMode)
		},
		initialUrl,
		playerRef,
		bgRef,
		containerRef
	}
}
