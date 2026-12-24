import { useTranslations } from 'next-intl'

import { PlaylistMiniCard } from '@/entities/playlist'
import type { IPlaylistPreview } from '@/entities/playlist'

import { AsidePanel } from '@/shared/ui/aside-panel'

export function OtherPlaylistsAside({ playlists }: { playlists: IPlaylistPreview[] }) {
	const t = useTranslations()
	return (
		<AsidePanel
			title={t('channel.otherPlaylists')}
			subtitle={`${playlists.length} playlists`}
		>
			<span className='divider' />
			<div className='flex flex-col gap-[12rem]'>
				{playlists.map(playlist => (
					<PlaylistMiniCard
						key={playlist.id}
						playlist={playlist}
					/>
				))}
			</div>
		</AsidePanel>
	)
}
