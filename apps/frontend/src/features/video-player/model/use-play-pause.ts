import { type RefObject, useEffect, useState } from 'react'

export function usePlayPause(playerRef: RefObject<HTMLVideoElement | null>) {
	const [isPlaying, setIsPlaying] = useState(false)

	useEffect(() => {
		const player = playerRef.current
		if (!player) return

		const handlePlay = () => setIsPlaying(true)
		const handlePause = () => setIsPlaying(false)

		player.addEventListener('play', handlePlay)
		player.addEventListener('pause', handlePause)
		player.addEventListener('emptied', handlePause)

		return () => {
			player.removeEventListener('play', handlePlay)
			player.removeEventListener('pause', handlePause)
			player.removeEventListener('emptied', handlePause)
		}
	}, [playerRef])

	const togglePlayPause = () => {
		const player = playerRef.current
		if (!player) return

		if (player.paused) player.play().catch(() => setIsPlaying(false))
		else player.pause()
	}

	return { isPlaying, togglePlayPause }
}
