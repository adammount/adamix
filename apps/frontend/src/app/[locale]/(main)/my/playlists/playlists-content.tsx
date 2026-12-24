'use client'

import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { useUserPlaylists } from '@/entities/playlist'
import { VideoRowSkeleton } from '@/entities/video'

import { AsideLayout } from '@/shared/ui/aside-layout'
import { AsidePanel } from '@/shared/ui/aside-panel'
import { EmptyState } from '@/shared/ui/empty-state'
import { GlassButton } from '@/shared/ui/glass-button'
import { Presence } from '@/shared/ui/presence'

import { CreatePlaylist } from './create-playlist'
import { PlaylistRow } from './playlist-row'

export function PlaylistsContent() {
	const t = useTranslations()
	const [isCreating, setIsCreating] = useState(false)
	const { data: playlists = [], isPending } = useUserPlaylists()

	return (
		<AsideLayout
			title={t('nav.playlists')}
			aside={
				<AsidePanel
					title={t('video.yourPlaylists')}
					subtitle={`${playlists.length} playlists`}
				>
					<span className='divider' />
					<GlassButton
						onClick={() => setIsCreating(true)}
						variant='gradient'
						icon={
							<Plus
								className='size-[14rem] md:size-[16rem]'
								aria-hidden='true'
							/>
						}
						className='h-[36rem] px-[17rem] text-[12rem] md:h-[46rem] md:px-[21rem] md:text-[14rem]'
					>
						{t('playlists.create')}
					</GlassButton>
				</AsidePanel>
			}
		>
			<div className='flex flex-col gap-[20rem]'>
				{isPending ? (
					<VideoRowSkeleton count={4} />
				) : playlists.length ? (
					playlists.map(playlist => (
						<PlaylistRow
							key={playlist.id}
							playlist={playlist}
						/>
					))
				) : (
					<EmptyState
						title={t('video.noPlaylists')}
						description={t('playlists.emptyText')}
					/>
				)}
			</div>

			<Presence>{isCreating && <CreatePlaylist onClose={() => setIsCreating(false)} />}</Presence>
		</AsideLayout>
	)
}
