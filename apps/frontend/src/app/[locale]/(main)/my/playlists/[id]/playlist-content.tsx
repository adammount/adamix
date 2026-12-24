'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { PlaylistHeader, playlistService } from '@/entities/playlist'
import { useAuth } from '@/entities/session'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { AsideLayout } from '@/shared/ui/aside-layout'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { OtherPlaylistsAside } from './other-playlists-aside'
import { PlaylistOwnerActions } from './playlist-owner-actions'
import { PlaylistTracks } from './playlist-tracks'

export function PlaylistContent({ id }: { id: string }) {
	const t = useTranslations()
	const { user } = useAuth()
	const { data: playlist, isPending } = useQuery({
		queryKey: QUERY_KEYS.PLAYLIST(id),
		queryFn: () => playlistService.getPlaylistById(id)
	})

	const isOwner = !!user && playlist?.user.id === user.id

	return (
		<AsideLayout
			title={t('playlists.playlist')}
			aside={
				!!playlist?.otherPlaylists.length && (
					<OtherPlaylistsAside playlists={playlist.otherPlaylists} />
				)
			}
		>
			{isPending ? (
				<SkeletonLoader
					count={1}
					className='h-[290rem] w-full rounded-[40rem]'
				/>
			) : playlist ? (
				<div className='flex flex-col gap-[24rem]'>
					<PlaylistHeader
						playlist={playlist}
						actions={isOwner && <PlaylistOwnerActions playlist={playlist} />}
					/>
					<PlaylistTracks
						playlist={playlist}
						isOwner={isOwner}
					/>
				</div>
			) : (
				<p className='text-[16rem] text-white-60'>{t('playlists.notFound')}</p>
			)}
		</AsideLayout>
	)
}
