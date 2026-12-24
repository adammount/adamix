import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { type IVideo, studioVideoService } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

export function VisibilityButton({ video: { id, title, isPublic } }: { video: IVideo }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()

	const { mutate: toggleVisibility, isPending } = useMutation({
		mutationKey: ['toggle video visibility', id],
		mutationFn: () => studioVideoService.update(id, { isPublic: !isPublic }),
		onSuccess() {
			toast.success(isPublic ? t('studio.isPrivateNow') : t('studio.isPublicNow'))
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STUDIO_VIDEO(id) })
			return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STUDIO_VIDEO_LIST })
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('studio.visibilityFailed')))
		}
	})

	const label = isPublic ? t('studio.makePrivate') : t('studio.makePublic')
	const Icon = isPublic ? Eye : EyeOff

	return (
		<button
			type='button'
			onClick={() => toggleVisibility()}
			disabled={isPending}
			className='glass-icon-btn disabled-state text-white-60 not-disabled:hover-desktop:text-white'
			title={label}
			aria-label={`${label}: ${title}`}
		>
			<Icon
				className='size-[16rem]'
				aria-hidden='true'
			/>
		</button>
	)
}
