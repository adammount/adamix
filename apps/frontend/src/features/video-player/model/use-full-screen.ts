import type { RefObject } from 'react'

interface WebkitVideoElement extends HTMLVideoElement {
	webkitEnterFullscreen?: () => void
}

export function useFullScreen(
	containerRef: RefObject<HTMLDivElement | null>,
	playerRef: RefObject<HTMLVideoElement | null>
) {
	const enterVideoFullScreen = () => {
		const player: WebkitVideoElement | null = playerRef.current
		player?.webkitEnterFullscreen?.()
	}

	const toggleFullScreen = () => {
		const container = containerRef.current
		if (!container) return

		if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
		else if (document.fullscreenEnabled) {
			container.requestFullscreen().catch(enterVideoFullScreen)
		} else enterVideoFullScreen()
	}

	return { toggleFullScreen }
}
