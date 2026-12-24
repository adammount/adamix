import { type RefObject, useEffect, useState } from 'react'

const RESTORED_VOLUME = 0.5

export function useVideoVolume(playerRef: RefObject<HTMLVideoElement | null>) {
	const [volume, setVolume] = useState(1)
	const [isMuted, setIsMuted] = useState(false)

	useEffect(() => {
		const player = playerRef.current
		if (!player) return

		const handleVolumeChange = () => {
			setVolume(player.volume)
			setIsMuted(player.muted || player.volume === 0)
		}

		player.addEventListener('volumechange', handleVolumeChange)
		return () => player.removeEventListener('volumechange', handleVolumeChange)
	}, [playerRef])

	const changeVolume = (value: number) => {
		const player = playerRef.current
		if (!player) return

		player.volume = Math.min(Math.max(value, 0), 1)
		player.muted = player.volume === 0
	}

	const toggleMute = () => {
		const player = playerRef.current
		if (!player) return

		if (player.volume === 0) changeVolume(RESTORED_VOLUME)
		else player.muted = !player.muted
	}

	return { volume, isMuted, changeVolume, toggleMute }
}
