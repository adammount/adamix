import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { watchHistoryService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { uniqueById } from '@/shared/lib/unique-by-id'

const LIMIT = 30

export function useWatchHistory() {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()

	const { pages, totalCount, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.WATCH_HISTORY,
		queryFn: page => watchHistoryService.getUserHistory({ page, limit: LIMIT })
	})

	const { mutate: clearHistory, isPending: isClearing } = useMutation({
		mutationKey: ['clear-history'],
		mutationFn: () => watchHistoryService.clearHistory(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WATCH_HISTORY }),
		onError(error) {
			toast.error(getErrorMessage(error, t('history.clearFailed')))
		}
	})

	const { mutate: removeVideo } = useMutation({
		mutationKey: ['remove from history'],
		mutationFn: (videoId: string) => watchHistoryService.removeFromHistory(videoId),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.WATCH_HISTORY }),
		onError(error) {
			toast.error(getErrorMessage(error, t('history.removeFailed')))
		}
	})

	return {
		history: uniqueById(pages.flatMap(({ items }) => items)),
		totalCount,
		query,
		clearHistory: () => clearHistory(),
		isClearing,
		removeVideo
	}
}
