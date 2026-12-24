import { useTranslations } from 'next-intl'

import { PlayAllButton, ShuffleButton } from '@/entities/playlist'
import type { ILikedVideo } from '@/entities/video'

import { useFormat } from '@/shared/i18n/use-format'
import { AsidePanel } from '@/shared/ui/aside-panel'

interface Props {
	count: number
	videos: ILikedVideo[]
}

export function LikedPlaylistAside({ count, videos }: Props) {
	const t = useTranslations()
	const format = useFormat()
	return (
		<AsidePanel
			title={t('playlists.playlist')}
			subtitle={format.count('videos', count)}
		>
			<div className='flex flex-col gap-[16rem]'>
				<span className='divider' />
				<PlayAllButton videos={videos} />
			</div>
			<ShuffleButton
				videos={videos}
				variant='ghost'
			/>
		</AsidePanel>
	)
}
