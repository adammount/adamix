import { type RefObject, useEffect, useState } from 'react'

import { clampTime, getBufferedPercent } from '../lib/video-time'

const SKIP_TIME_SECONDS = 10

export type SkipDirection = 'forward' | 'backward'

export function useVideoProgress(playerRef: RefObject<HTMLVideoElement | null>) {
	const [currentTime, setCurrentTime] = useState(0)
	const [videoTime, setVideoTime] = useState(0)
	const [buffered, setBuffered] = useState(0)

	useEffect(() => {
		const player = playerRef.current
		if (!player) return

		const handleTimeChange = () => setCurrentTime(player.currentTime)
		const handleBuffer = () => setBuffered(getBufferedPercent(player))
		const handleMetadata = () => {
			setVideoTime(Number.isFinite(player.duration) ? player.duration : 0)
			handleTimeChange()
			handleBuffer()
		}

		if (player.readyState >= HTMLMediaElement.HAVE_METADATA) handleMetadata()

		player.addEventListener('loadedmetadata', handleMetadata)
		player.addEventListener('timeupdate', handleTimeChange)
		player.addEventListener('seeking', handleTimeChange)
		player.addEventListener('progress', handleBuffer)

		return () => {
			player.removeEventListener('loadedmetadata', handleMetadata)
			player.removeEventListener('timeupdate', handleTimeChange)
			player.removeEventListener('seeking', handleTimeChange)
			player.removeEventListener('progress', handleBuffer)
		}
	}, [playerRef])

	const seek = (time: number) => {
		if (!playerRef.current) return

		playerRef.current.currentTime = time
		setCurrentTime(time)
	}

	const skipTime = (direction: SkipDirection) => {
		const player = playerRef.current
		if (!player) return

		const offset = direction === 'forward' ? SKIP_TIME_SECONDS : -SKIP_TIME_SECONDS
		seek(clampTime(player.currentTime + offset, player.duration))
	}

	return {
		currentTime,
		videoTime,
		buffered,
		progress: videoTime ? (currentTime / videoTime) * 100 : 0,
		seek,
		skipTime
	}
}
