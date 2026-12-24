import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { type IPlaylistDetail, PlaylistTrackRow, playlistService } from '@/entities/playlist'
import type { IVideo } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { moveItem } from '@/shared/lib/move-item'

interface Props {
	playlist: IPlaylistDetail
	isOwner: boolean
}

interface IPlaylistChange {
	next: IVideo[]
	removedId?: string
}

const BUTTON_CLASS =
	'glass-icon-btn disabled-state text-white-60 not-disabled:hover-desktop:text-white'

export function PlaylistTracks({ playlist: { id, videos }, isOwner }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const queryKey = QUERY_KEYS.PLAYLIST(id)

	const { mutate: saveVideos, isPending } = useMutation({
		mutationKey: ['change playlist videos', id],
		mutationFn: ({ next, removedId }: IPlaylistChange): Promise<unknown> =>
			removedId
				? playlistService.toggleVideoInPlaylist(id, removedId)
				: playlistService.reorderVideos(
						id,
						next.map(video => video.id)
					),
		async onMutate({ next }) {
			await queryClient.cancelQueries({ queryKey })
			queryClient.setQueryData<IPlaylistDetail>(
				queryKey,
				current => current && { ...current, videos: next }
			)
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('playlists.changeFailed')))
		},
		onSettled() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLISTS })
			return queryClient.invalidateQueries({ queryKey })
		}
	})

	return (
		<div className='flex flex-col gap-[12rem]'>
			{videos.map((video, index) => (
				<div
					key={video.id}
					className='flex items-center gap-[8rem]'
				>
					<div className='min-w-0 flex-1'>
						<PlaylistTrackRow
							video={video}
							index={index + 1}
						/>
					</div>
					{isOwner && (
						<div className='flex shrink-0 flex-col gap-[4rem] md:flex-row'>
							<button
								type='button'
								className={BUTTON_CLASS}
								disabled={isPending || index === 0}
								onClick={() => saveVideos({ next: moveItem(videos, index, index - 1) })}
								aria-label={t('playlists.moveUp', { title: video.title })}
							>
								<ChevronUp
									className='size-[16rem]'
									aria-hidden='true'
								/>
							</button>
							<button
								type='button'
								className={BUTTON_CLASS}
								disabled={isPending || index === videos.length - 1}
								onClick={() => saveVideos({ next: moveItem(videos, index, index + 1) })}
								aria-label={t('playlists.moveDown', { title: video.title })}
							>
								<ChevronDown
									className='size-[16rem]'
									aria-hidden='true'
								/>
							</button>
							<button
								type='button'
								className={BUTTON_CLASS}
								disabled={isPending}
								onClick={() =>
									saveVideos({
										next: videos.filter(item => item.id !== video.id),
										removedId: video.id
									})
								}
								aria-label={t('playlists.removeVideo', { title: video.title })}
							>
								<X
									className='size-[16rem]'
									aria-hidden='true'
								/>
							</button>
						</div>
					)}
				</div>
			))}
		</div>
	)
}
