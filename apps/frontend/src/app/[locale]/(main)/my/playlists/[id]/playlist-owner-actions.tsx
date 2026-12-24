import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Lock, Pencil, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { type IPlaylistDetail, playlistService } from '@/entities/playlist'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { ConfirmModal } from '@/shared/ui/confirm-modal'
import { GlassButton } from '@/shared/ui/glass-button'
import { Presence } from '@/shared/ui/presence'

import { EditPlaylist } from './edit-playlist'

const BUTTON_CLASS = 'gap-[8rem] text-[12rem] md:text-[14rem]'

export function PlaylistOwnerActions({ playlist }: { playlist: IPlaylistDetail }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const queryClient = useQueryClient()
	const [openModal, setOpenModal] = useState<'edit' | 'delete' | null>(null)

	const { mutate: deletePlaylist, isPending } = useMutation({
		mutationKey: ['delete a playlist', playlist.id],
		mutationFn: () => playlistService.deletePlaylist(playlist.id),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLISTS })
			toast.success(t('playlists.deleted'))
			router.replace(PAGE.PLAYLISTS())
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('playlists.deleteFailed')))
		}
	})

	const handleClose = () => setOpenModal(null)

	return (
		<div className='flex flex-wrap items-center gap-[12rem]'>
			<GlassButton
				onClick={() => setOpenModal('edit')}
				icon={
					<Pencil
						className='size-[14rem]'
						aria-hidden='true'
					/>
				}
				className={BUTTON_CLASS}
			>
				{t('common.edit')}
			</GlassButton>
			<GlassButton
				onClick={() => setOpenModal('delete')}
				icon={
					<Trash2
						className='size-[14rem]'
						aria-hidden='true'
					/>
				}
				className={BUTTON_CLASS}
			>
				{t('common.delete')}
			</GlassButton>
			{!playlist.isPublic && (
				<span className='flex items-center gap-[6rem] text-[12rem] text-white-60'>
					<Lock
						className='size-[12rem]'
						aria-hidden='true'
					/>
					{t('common.private')}
				</span>
			)}

			<Presence>
				{openModal === 'edit' && (
					<EditPlaylist
						playlist={playlist}
						onClose={handleClose}
					/>
				)}
			</Presence>
			<Presence>
				{openModal === 'delete' && (
					<ConfirmModal
						title={t('playlists.deleteTitle')}
						confirmLabel={t('common.delete')}
						isPending={isPending}
						onConfirm={() => deletePlaylist()}
						onClose={handleClose}
					>
						{t('playlists.deleteText', { title: playlist.title })}
					</ConfirmModal>
				)}
			</Presence>
		</div>
	)
}
