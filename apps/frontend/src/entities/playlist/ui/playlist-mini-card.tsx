import Link from 'next/link'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { VideoThumbnail } from '@/shared/ui/video-thumbnail'

import { getPlaylistCover } from '../lib/get-playlist-cover'
import type { IPlaylistPreview } from '../model/playlist.types'

export function PlaylistMiniCard({ playlist }: { playlist: IPlaylistPreview }) {
	const format = useFormat()
	const cover = getPlaylistCover(playlist, 128)

	return (
		<Link
			href={PAGE.PLAYLISTS(playlist.id)}
			className='group transition-base flex items-center gap-[8rem] rounded-[16rem] p-[4rem] hover-desktop:bg-surface'
		>
			<VideoThumbnail
				src={cover}
				alt={playlist.title}
				sizes='64px'
				rounded='rounded-[16rem]'
				className='size-[64rem] shrink-0'
			/>
			<div className='flex flex-col gap-[4rem]'>
				<p className='transition-fast line-clamp-1 text-[14rem] text-white-60 group-hover:text-white'>
					{playlist.title}
				</p>
				<p className='text-[12rem] leading-[16rem] text-white-60'>
					{format.count('videos', playlist._count.videos)}
				</p>
			</div>
		</Link>
	)
}
