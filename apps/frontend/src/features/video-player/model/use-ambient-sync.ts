import { type RefObject, useEffect } from 'react'

const SYNC_INTERVAL_MS = 2000
const MAX_DRIFT_SECONDS = 0.5

function syncTime(player: HTMLVideoElement, bg: HTMLVideoElement) {
	if (Math.abs(bg.currentTime - player.currentTime) > MAX_DRIFT_SECONDS) {
		bg.currentTime = player.currentTime
	}
}

interface Props {
	isLightingMode: boolean
	isPlaying: boolean
}

export function useAmbientSync(
	playerRef: RefObject<HTMLVideoElement | null>,
	bgRef: RefObject<HTMLVideoElement | null>,
	{ isLightingMode, isPlaying }: Props
) {
	useEffect(() => {
		const player = playerRef.current
		const bg = bgRef.current
		if (!isLightingMode || !player || !bg) return

		const handleSeeked = () => syncTime(player, bg)

		handleSeeked()
		player.addEventListener('seeked', handleSeeked)

		return () => player.removeEventListener('seeked', handleSeeked)
	}, [isLightingMode, playerRef, bgRef])

	useEffect(() => {
		const player = playerRef.current
		const bg = bgRef.current
		if (!isLightingMode || !isPlaying || !player || !bg) return

		bg.play().catch(() => {})

		const interval = setInterval(() => syncTime(player, bg), SYNC_INTERVAL_MS)

		return () => {
			clearInterval(interval)
			bg.pause()
		}
	}, [isLightingMode, isPlaying, playerRef, bgRef])
}
