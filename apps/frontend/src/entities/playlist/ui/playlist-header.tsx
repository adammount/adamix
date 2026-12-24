import Image from 'next/image'
import type { ReactNode } from 'react'

import { useFormat } from '@/shared/i18n/use-format'

import { getPlaylistCover } from '../lib/get-playlist-cover'
import type { IPlaylistDetail } from '../model/playlist.types'

import { PlayAllButton, ShuffleButton } from './playlist-play-actions'

interface Props {
	playlist: IPlaylistDetail
	actions?: ReactNode
}

export function PlaylistHeader({ playlist, actions }: Props) {
	const format = useFormat()
	const { videos } = playlist

	return (
		<div className='flex flex-col gap-[12rem] rounded-[24rem] glass px-[13rem] py-[17rem] md:flex-row md:items-center md:gap-[24rem] md:rounded-[40rem] md:p-[17rem]'>
			<div className='relative aspect-square w-full shrink-0 overflow-hidden rounded-[16rem] md:size-[256rem] md:rounded-[24rem]'>
				<Image
					src={getPlaylistCover(playlist)}
					alt=''
					fill
					sizes='(max-width: 767px) 100vw, 256px'
					className='object-cover'
					priority
				/>
			</div>
			<div className='flex flex-col gap-[16rem]'>
				<div className='flex flex-col gap-[4rem]'>
					<h2 className='font-heading text-[30rem] font-semibold leading-[normal] text-white md:text-[36rem] md:font-medium md:leading-[40rem]'>
						{playlist.title}
					</h2>
					<p className='text-[14rem] text-white-60'>
						{format.count('videos', videos.length)} • {format.count('views', playlist.viewsCount)}
					</p>
				</div>
				<div className='flex items-start gap-[12rem]'>
					<PlayAllButton videos={videos} />
					<ShuffleButton videos={videos} />
				</div>
				{actions}
			</div>
		</div>
	)
}
