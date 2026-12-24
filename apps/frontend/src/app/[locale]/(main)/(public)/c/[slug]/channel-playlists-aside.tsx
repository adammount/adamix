import cn from 'clsx'
import { useTranslations } from 'next-intl'
import Image from 'next/image'

import { getPlaylistCover } from '@/entities/playlist'
import type { IPlaylistPreview } from '@/entities/playlist'

import { useFormat } from '@/shared/i18n/use-format'
import { AsidePanel } from '@/shared/ui/aside-panel'

interface Props {
	playlists: IPlaylistPreview[]
	activeId: string
	onSelect: (id: string) => void
}

export function ChannelPlaylistsAside({ playlists, activeId, onSelect }: Props) {
	const t = useTranslations()
	const format = useFormat()
	return (
		<AsidePanel
			title={t('channel.otherPlaylists')}
			subtitle={format.count('playlists', playlists.length)}
		>
			<span className='divider' />
			<div className='flex flex-col gap-[12rem]'>
				{playlists.map(playlist => {
					const cover = getPlaylistCover(playlist, 128)

					return (
						<button
							key={playlist.id}
							type='button'
							aria-pressed={playlist.id === activeId}
							onClick={() => onSelect(playlist.id)}
							className={cn(
								'flex items-center gap-[8rem] rounded-[16rem] p-[4rem] text-left transition-base',
								playlist.id === activeId ? 'bg-surface' : 'hover-desktop:bg-surface'
							)}
						>
							<div className='relative size-[64rem] shrink-0 overflow-hidden rounded-[16rem]'>
								<Image
									src={cover}
									alt=''
									fill
									sizes='64px'
									className='object-cover'
								/>
							</div>
							<div className='flex flex-col gap-[4rem]'>
								<p className='line-clamp-1 text-[14rem] text-white'>{playlist.title}</p>
								<p className='text-[12rem] leading-[16rem] text-white-60'>
									{format.count('videos', playlist._count.videos)}
								</p>
							</div>
						</button>
					)
				})}
			</div>
		</AsidePanel>
	)
}
