import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

import { useAuth } from '@/entities/session'
import { type ILikeState, type ISingleVideo, likeService } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

import { toggleLikeState } from '../lib/toggle-like-state'

export function useLike({ id, _count }: ISingleVideo) {
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const router = useRouter()
	const { isLoggedIn } = useAuth()

	const queryKey = QUERY_KEYS.LIKE(id)
	const initialState: ILikeState = { isLiked: false, likesCount: _count.likes }

	const { data: state = initialState } = useQuery({
		queryKey,
		queryFn: () => likeService.getState(id),
		enabled: isLoggedIn
	})

	const { mutate, isPending } = useMutation({
		mutationKey: ['like', id],
		mutationFn: () => likeService.toggle(id),
		async onMutate() {
			await queryClient.cancelQueries({ queryKey })
			const previous = queryClient.getQueryData<ILikeState>(queryKey)
			queryClient.setQueryData<ILikeState>(queryKey, toggleLikeState(previous ?? initialState))

			return { previous }
		},
		onSuccess(newState) {
			queryClient.setQueryData(queryKey, newState)
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LIKED_VIDEOS })
		},
		onError(error, _variables, context) {
			queryClient.setQueryData(queryKey, context?.previous ?? initialState)
			toast.error(getErrorMessage(error))
		}
	})

	const toggleLike = () => {
		if (!isLoggedIn) router.push(PAGE.AUTH)
		else if (!isPending) mutate()
	}

	return { ...state, toggleLike }
}
