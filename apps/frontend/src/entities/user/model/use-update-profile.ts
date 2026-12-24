import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

import { userService } from '../api/user.service'

import type { IProfileUpdate } from './update-profile.types'

export function useUpdateProfile() {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()

	return useMutation({
		mutationKey: ['update-profile'],
		mutationFn: (data: IProfileUpdate) => userService.updateProfile(data),
		onSuccess(profile) {
			queryClient.setQueryData(QUERY_KEYS.PROFILE, profile)
			toast.success(t('common.saved'))
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('settings.saveFailed')))
		}
	})
}
