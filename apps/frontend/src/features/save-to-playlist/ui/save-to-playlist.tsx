'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Check, ListVideo } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

import { playlistService, useUserPlaylists } from '@/entities/playlist'
import { useAuth } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { useOutside } from '@/shared/lib/use-outside'

export function SaveToPlaylist({ videoId }: { videoId: string }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const queryClient = useQueryClient()
	const { isLoggedIn } = useAuth()
	const { data: playlists = [] } = useUserPlaylists()
	const { isShow, ref, setIsShow } = useOutside<HTMLDivElement>()

	const { mutate: togglePlaylist, isPending } = useMutation({
		mutationKey: ['toggle video'],
		mutationFn: (playlistId: string) => playlistService.toggleVideoInPlaylist(playlistId, videoId),
		onSuccess(_data, playlistId) {
			toast.success(t('video.savedToPlaylist'), { id: 'playlist' })
			setIsShow(false)
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLISTS })
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PLAYLIST(playlistId) })
		},
		onError(error) {
			toast.error(getErrorMessage(error))
		}
	})

	const handleToggle = () => {
		if (isLoggedIn) setIsShow(!isShow)
		else router.push(PAGE.AUTH)
	}

	return (
		<div
			className='relative z-10'
			ref={ref}
		>
			<button
				type='button'
				onClick={handleToggle}
				aria-expanded={isShow}
				className='glass-pill h-[36rem] gap-[8rem] px-[17rem] text-[12rem] md:h-[44rem] md:px-[21rem] md:text-[14rem]'
			>
				<ListVideo
					className='size-[14rem] md:size-[16rem]'
					aria-hidden='true'
				/>
				{t('common.save')}
			</button>
			<ul
				data-open={isShow}
				inert={!isShow}
				aria-label={t('video.yourPlaylists')}
				className='popover glass-strong absolute right-0 top-[44rem] flex w-max max-w-[200rem] flex-col gap-[8rem] rounded-[20rem] p-[12rem] md:top-[52rem]'
			>
				{playlists.length ? (
					playlists.map(({ id, title, videos }) => {
						const isSaved = videos.some(video => video.id === videoId)

						return (
							<li key={id}>
								<button
									type='button'
									onClick={() => togglePlaylist(id)}
									aria-pressed={isSaved}
									className='disabled-state flex w-full items-center gap-[6rem] rounded-[12rem] px-[8rem] py-[6rem] text-left text-[14rem] text-white-60 transition-fast not-disabled:hover-desktop:bg-surface not-disabled:hover-desktop:text-white'
									disabled={isPending}
								>
									{isSaved && (
										<Check
											className='size-[14rem] text-accent'
											aria-hidden='true'
										/>
									)}
									{title}
								</button>
							</li>
						)
					})
				) : (
					<li className='flex flex-col gap-[6rem] px-[8rem] py-[4rem]'>
						<span className='text-[13rem] text-white-60'>{t('video.noPlaylists')}</span>
						<Link
							href={PAGE.PLAYLISTS()}
							className='text-[13rem] text-accent transition-fast hover-desktop:opacity-80'
						>
							{t('video.createOne')}
						</Link>
					</li>
				)}
			</ul>
		</div>
	)
}
