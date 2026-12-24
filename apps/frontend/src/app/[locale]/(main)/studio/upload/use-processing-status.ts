import { useQuery } from '@tanstack/react-query'

import { fileService } from '@/features/upload-file'

import { QUERY_KEYS } from '@/shared/config/query-keys'

const POLLING_INTERVAL_MS = 3000
const COMPLETE_STATUS = 100

export function isProcessing(status: number | undefined) {
	return status === undefined || (status >= 0 && status < COMPLETE_STATUS)
}

export function useProcessingStatus(fileName: string) {
	const { data } = useQuery({
		queryKey: QUERY_KEYS.PROCESSING_VIDEO(fileName),
		queryFn: () => fileService.getProcessingStatus(fileName),
		refetchInterval: ({ state }) =>
			isProcessing(state.data?.status) ? POLLING_INTERVAL_MS : false,
		enabled: !!fileName
	})

	const status = data?.status ?? 0

	return {
		progress: Math.max(0, status),
		isFailed: status < 0,
		isReady: status >= COMPLETE_STATUS
	}
}
