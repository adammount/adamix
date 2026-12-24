import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { type IPlaylistData, type IPlaylistDetail, playlistService } from '@/entities/playlist'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Modal } from '@/shared/ui/modal'

import { PlaylistForm } from '../playlist-form'

interface Props {
	playlist: IPlaylistDetail
	onClose: () => void
}

export function EditPlaylist({ playlist: { id, title, isPublic }, onClose }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const form = useForm<IPlaylistData>({ mode: 'onChange', defaultValues: { title, isPublic } })

	const { mutate, isPending } = useMutation({
		mutationKey: ['update a playlist', id],
		mutationFn: (data: IPlaylistData) => playlistService.updatePlaylist(id, data),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLISTS })
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLIST(id) })
			toast.success(t('common.saved'))
			onClose()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('playlists.saveFailed')))
		}
	})

	return (
		<Modal
			title={t('playlists.edit')}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<PlaylistForm
				form={form}
				onSubmit={data => mutate(data)}
				isPending={isPending}
				submitLabel={t('common.save')}
			/>
		</Modal>
	)
}
