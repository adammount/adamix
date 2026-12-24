import { type RefObject, useEffect, useState } from 'react'

import { type EnumVideoPlayerQuality, getVideoUrl } from '@/entities/video'

interface Props {
	fileName: string
	preferredQuality: EnumVideoPlayerQuality
}

export function useVideoQuality(
	playerRef: RefObject<HTMLVideoElement | null>,
	{ fileName, preferredQuality }: Props
) {
	const [selectedQuality, setSelectedQuality] = useState<EnumVideoPlayerQuality | null>(null)
	const quality = selectedQuality ?? preferredQuality
	const url = getVideoUrl(quality, fileName)
	const [initialUrl] = useState(url)

	useEffect(() => {
		const player = playerRef.current
		if (!player || player.getAttribute('src') === url) return

		const { currentTime, paused } = player

		player.src = url
		player.currentTime = currentTime

		if (!paused) player.play().catch(() => {})
	}, [url, playerRef])

	return { quality, initialUrl, changeQuality: setSelectedQuality }
}
