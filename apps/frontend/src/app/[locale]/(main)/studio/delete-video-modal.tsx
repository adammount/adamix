import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { type IVideo, studioVideoService } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { ConfirmModal } from '@/shared/ui/confirm-modal'

interface Props {
	video: IVideo
	onClose: () => void
}

export function DeleteVideoModal({ video, onClose }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()

	const { mutate: deleteVideo, isPending } = useMutation({
		mutationKey: ['delete a video'],
		mutationFn: () => studioVideoService.delete(video.id),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STUDIO_VIDEO_LIST })
			toast.success(t('studio.deleted'))
			onClose()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('studio.deleteFailed')))
		}
	})

	return (
		<ConfirmModal
			title={t('studio.deleteTitle')}
			confirmLabel={t('common.delete')}
			isPending={isPending}
			onConfirm={() => deleteVideo()}
			onClose={onClose}
		>
			{t('studio.deleteText', { title: video.title })}
		</ConfirmModal>
	)
}
