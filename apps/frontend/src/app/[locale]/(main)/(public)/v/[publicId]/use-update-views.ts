import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { useAuth } from '@/entities/session'
import { type ISingleVideo, videoService, watchHistoryService } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'

export function useUpdateViews({ id, publicId }: ISingleVideo) {
	const queryClient = useQueryClient()
	const { isLoggedIn } = useAuth()
	const countedPublicId = useRef<string>(null)
	const savedVideoId = useRef<string>(null)

	const { mutate: updateViews } = useMutation({
		mutationKey: ['update-video-views'],
		mutationFn: (videoPublicId: string) => videoService.updateViews(videoPublicId)
	})

	const { mutate: addToHistory, data: historyItem } = useMutation({
		mutationKey: ['update-watch-history'],
		mutationFn: (videoId: string) => watchHistoryService.addToHistory(videoId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WATCH_HISTORY })
	})

	const { mutate: savePosition } = useMutation({
		mutationKey: ['save-watch-position'],
		mutationFn: (position: number) => watchHistoryService.savePosition(id, position)
	})

	useEffect(() => {
		if (countedPublicId.current === publicId) return

		countedPublicId.current = publicId
		updateViews(publicId)
	}, [publicId, updateViews])

	useEffect(() => {
		if (!isLoggedIn || savedVideoId.current === id) return

		savedVideoId.current = id
		addToHistory(id)
	}, [id, isLoggedIn, addToHistory])

	const handlePositionChange = (position: number) => {
		if (historyItem) savePosition(position)
	}

	return { startTime: historyItem?.position, handlePositionChange }
}
