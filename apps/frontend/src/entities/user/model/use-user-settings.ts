import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { useAuth } from '@/entities/session'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

import { settingsService } from '../api/settings.service'

import type { IUserSettings, IUserSettingsUpdate } from './settings.types'

export function useUserSettings() {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const { isLoggedIn } = useAuth()
	const queryClient = useQueryClient()

	const { data: settings, isLoading } = useQuery({
		queryKey: QUERY_KEYS.USER_SETTINGS,
		queryFn: () => settingsService.getSettings(),
		enabled: isLoggedIn
	})

	const { mutate: update } = useMutation({
		mutationKey: ['update-user-settings'],
		mutationFn: (patch: IUserSettingsUpdate) => settingsService.updateSettings(patch),
		async onMutate(patch) {
			await queryClient.cancelQueries({ queryKey: QUERY_KEYS.USER_SETTINGS })
			const previous = queryClient.getQueryData<IUserSettings>(QUERY_KEYS.USER_SETTINGS)

			queryClient.setQueryData<IUserSettings>(
				QUERY_KEYS.USER_SETTINGS,
				current => current && { ...current, ...patch }
			)

			return { previous }
		},
		onError(error, _patch, context) {
			queryClient.setQueryData(QUERY_KEYS.USER_SETTINGS, context?.previous)
			toast.error(getErrorMessage(error, t('settings.settingsFailed')))
		}
	})

	return { settings, isLoading, update }
}
