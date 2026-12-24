import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

import { channelService } from '@/entities/channel'
import { useAuth } from '@/entities/session'
import { useProfile } from '@/entities/user'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

export function useSubscription(slug: string) {
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const router = useRouter()
	const { isLoggedIn } = useAuth()
	const { profile } = useProfile()

	const { mutate, isPending } = useMutation({
		mutationKey: ['subscribe', slug],
		mutationFn: () => channelService.toggleSubscribe(slug),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SUBSCRIBED_VIDEOS })
			return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE })
		},
		onError(error) {
			toast.error(getErrorMessage(error))
		}
	})

	const toggleSubscription = () => {
		if (isLoggedIn) mutate()
		else router.push(PAGE.AUTH)
	}

	return {
		isOwner: profile?.channel?.slug === slug,
		isSubscribed: profile?.subscriptions.some(channel => channel.slug === slug) ?? false,
		isPending,
		toggleSubscription
	}
}
