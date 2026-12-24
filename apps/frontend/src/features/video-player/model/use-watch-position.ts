import { type RefObject, useEffect, useEffectEvent } from 'react'

import { getResumePosition } from '../lib/video-time'

const SAVE_INTERVAL_SECONDS = 10
const RESUME_THRESHOLD_SECONDS = 5

interface Props {
	startTime?: number
	onPositionChange?: (seconds: number) => void
}

export function useWatchPosition(
	playerRef: RefObject<HTMLVideoElement | null>,
	{ startTime = 0, onPositionChange = () => {} }: Props
) {
	const savePosition = useEffectEvent((player: HTMLVideoElement) => {
		onPositionChange(getResumePosition(player.currentTime, player.duration))
	})

	useEffect(() => {
		const player = playerRef.current
		if (player && startTime && player.currentTime < RESUME_THRESHOLD_SECONDS) {
			player.currentTime = startTime
		}
	}, [startTime, playerRef])

	useEffect(() => {
		const player = playerRef.current
		if (!player) return

		let savedTime = player.currentTime

		const handleTimeUpdate = () => {
			if (Math.abs(player.currentTime - savedTime) < SAVE_INTERVAL_SECONDS) return

			savedTime = player.currentTime
			savePosition(player)
		}
		const handlePause = () => {
			savedTime = player.currentTime
			savePosition(player)
		}

		player.addEventListener('timeupdate', handleTimeUpdate)
		player.addEventListener('pause', handlePause)

		return () => {
			player.removeEventListener('timeupdate', handleTimeUpdate)
			player.removeEventListener('pause', handlePause)
		}
	}, [playerRef])
}
