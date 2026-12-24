import { useQuery } from '@tanstack/react-query'

import { useAuth } from '@/entities/session'

import { QUERY_KEYS } from '@/shared/config/query-keys'

import { userService } from '../api/user.service'

export function useProfile() {
	const { isLoggedIn } = useAuth()

	const {
		data: profile,
		isLoading,
		isSuccess
	} = useQuery({
		queryKey: QUERY_KEYS.PROFILE,
		queryFn: () => userService.getProfile(),
		enabled: isLoggedIn
	})

	return { profile, isLoading, isSuccess }
}
