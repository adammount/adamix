import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { QUERY_KEYS } from '@/shared/config/query-keys'

import { pushService } from '../api/push.service'
import { disablePush, enablePush, getPushState } from '../lib/push-subscription'

export function usePushNotifications() {
	const t = useTranslations()
	const queryClient = useQueryClient()

	const { data: config } = useQuery({
		queryKey: QUERY_KEYS.PUSH_CONFIG,
		queryFn: () => pushService.getConfig()
	})
	const { data: state } = useQuery({
		queryKey: QUERY_KEYS.PUSH_SUBSCRIPTION,
		queryFn: getPushState
	})
	const publicKey = config?.publicKey

	const { mutate: toggle, isPending } = useMutation({
		mutationKey: ['toggle push notifications'],
		async mutationFn(isEnabled: boolean) {
			if (!isEnabled) return disablePush()
			if (publicKey) return enablePush(publicKey)
		},
		onError() {
			const isDenied = Notification.permission === 'denied'
			toast.error(isDenied ? t('push.denied') : t('push.failed'))
		},
		onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PUSH_SUBSCRIPTION })
	})

	return {
		isAvailable: !!publicKey && !!state?.isSupported,
		isEnabled: !!state?.isEnabled,
		isPending,
		toggle
	}
}
