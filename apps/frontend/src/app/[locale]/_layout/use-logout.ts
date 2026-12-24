import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

import { disablePush } from '@/features/push-notifications'

import { authService } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { usePathname } from '@/shared/i18n/navigation'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

const PROTECTED_PREFIXES = ['/studio', '/my/', '/admin']

export function useLogout(onLoggedOut: () => void = () => {}) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const pathname = usePathname()
	const queryClient = useQueryClient()

	const { mutate, isPending } = useMutation({
		mutationKey: ['logout'],
		async mutationFn() {
			await disablePush().catch(() => {})
			await authService.logout()
		},
		onSuccess() {
			queryClient.clear()

			if (PROTECTED_PREFIXES.some(prefix => pathname.startsWith(prefix))) router.push(PAGE.HOME)
			router.refresh()
			onLoggedOut()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('layout.logoutFailed')))
		}
	})

	return { logout: () => mutate(), isPending }
}
