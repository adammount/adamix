'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import {
	type IPlaylistPreview,
	PlaylistHeader,
	PlaylistTrackRow,
	playlistService
} from '@/entities/playlist'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { EmptyState } from '@/shared/ui/empty-state'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { ChannelPlaylistsAside } from './channel-playlists-aside'

export function ChannelPlaylistsTab({ playlists }: { playlists: IPlaylistPreview[] }) {
	const t = useTranslations()
	const [activeId, setActiveId] = useState(playlists[0]?.id ?? '')

	const { data: playlist, isPending } = useQuery({
		queryKey: QUERY_KEYS.PLAYLIST(activeId),
		queryFn: () => playlistService.getPlaylistById(activeId),
		enabled: !!activeId
	})

	if (!playlists.length) return <EmptyState title={t('channel.noPlaylists')} />

	return (
		<div className='flex flex-col items-start gap-[24rem] md:flex-row md:gap-[32rem]'>
			<div className='flex w-full min-w-0 flex-1 flex-col gap-[24rem]'>
				{isPending ? (
					<SkeletonLoader
						count={1}
						className='h-[290rem] w-full rounded-[40rem]'
					/>
				) : !playlist ? (
					<EmptyState title={t('channel.playlistFailed')} />
				) : (
					<>
						<PlaylistHeader playlist={playlist} />
						<div className='flex flex-col gap-[12rem]'>
							{playlist.videos.map((video, index) => (
								<PlaylistTrackRow
									key={video.id}
									video={video}
									index={index + 1}
								/>
							))}
						</div>
					</>
				)}
			</div>

			<ChannelPlaylistsAside
				playlists={playlists}
				activeId={activeId}
				onSelect={setActiveId}
			/>
		</div>
	)
}
