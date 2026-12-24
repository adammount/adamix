'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { type IPlaylistData, playlistService } from '@/entities/playlist'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Modal } from '@/shared/ui/modal'

import { PlaylistForm } from './playlist-form'

interface Props {
	onClose: () => void
}

export function CreatePlaylist({ onClose }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const form = useForm<IPlaylistData>({
		mode: 'onChange',
		defaultValues: { title: '', videoPublicId: '', isPublic: true }
	})

	const { mutate, isPending } = useMutation({
		mutationKey: ['create a playlist'],
		mutationFn: (data: IPlaylistData) => playlistService.createPlaylist(data),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLISTS })
			onClose()
			toast.success(t('playlists.created'))
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('playlists.createFailed')))
		}
	})

	return (
		<Modal
			title={t('playlists.create')}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<PlaylistForm
				form={form}
				onSubmit={data => mutate(data)}
				isPending={isPending}
				submitLabel={t('common.create')}
				hasVideoField
			/>
		</Modal>
	)
}
