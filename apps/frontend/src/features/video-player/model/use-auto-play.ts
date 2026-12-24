import { type RefObject, useEffect, useRef } from 'react'

export function useAutoPlay(playerRef: RefObject<HTMLVideoElement | null>, isEnabled: boolean) {
	const hasStarted = useRef(false)

	useEffect(() => {
		const player = playerRef.current
		if (!isEnabled || !player || hasStarted.current) return

		const start = () => {
			if (hasStarted.current) return
			hasStarted.current = true

			player.play().catch((error: DOMException) => {
				if (error.name !== 'NotAllowedError') return

				player.muted = true
				player.play().catch(() => {})
			})
		}

		if (player.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
			start()
			return
		}

		player.addEventListener('loadeddata', start)
		return () => player.removeEventListener('loadeddata', start)
	}, [isEnabled, playerRef])
}
