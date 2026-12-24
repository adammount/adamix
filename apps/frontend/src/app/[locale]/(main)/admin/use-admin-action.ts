import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

export function useAdminAction() {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()

	const { mutate: run, isPending } = useMutation({
		mutationKey: ['admin action'],
		mutationFn: (action: () => Promise<unknown>) => action(),
		onSuccess() {
			toast.success(t('common.saved'), { id: 'admin' })
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CATEGORIES })
			return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ADMIN })
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('admin.changeFailed')))
		}
	})

	return { run, isPending }
}
