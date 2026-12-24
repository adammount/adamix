import { type RefObject, useEffect, useEffectEvent } from 'react'

export function useVideoEnded(
	playerRef: RefObject<HTMLVideoElement | null>,
	onEnded: () => void = () => {}
) {
	const handleEnded = useEffectEvent(onEnded)

	useEffect(() => {
		const player = playerRef.current
		if (!player) return

		const listener = () => handleEnded()

		player.addEventListener('ended', listener)
		return () => player.removeEventListener('ended', listener)
	}, [playerRef])
}
