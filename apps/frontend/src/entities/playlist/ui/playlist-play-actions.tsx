import { Play, Shuffle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'

import type { IVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { GlassButton } from '@/shared/ui/glass-button'

const PILL_CLASS = 'h-[36rem] px-[17rem] text-[12rem] md:h-[46rem] md:px-[21rem] md:text-[14rem]'

type PlayableVideo = Pick<IVideo, 'publicId'>

function getAutoplayUrl({ publicId }: PlayableVideo) {
	return `${PAGE.VIDEO(publicId)}?autoplay=1`
}

export function PlayAllButton({ videos }: { videos: PlayableVideo[] }) {
	const t = useTranslations()
	const { push } = useRouter()

	return (
		<GlassButton
			onClick={() => push(getAutoplayUrl(videos[0]))}
			disabled={!videos.length}
			variant='gradient'
			icon={
				<Play
					className='size-[12rem] md:size-[14rem]'
					aria-hidden='true'
				/>
			}
			className={PILL_CLASS}
		>
			{t('playlists.playAll')}
		</GlassButton>
	)
}

interface ShuffleButtonProps {
	videos: PlayableVideo[]
	variant?: 'solid' | 'ghost'
}

export function ShuffleButton({ videos, variant = 'solid' }: ShuffleButtonProps) {
	const t = useTranslations()
	const { push } = useRouter()

	const handleShuffle = () => {
		push(getAutoplayUrl(videos[Math.floor(Math.random() * videos.length)]))
	}

	return (
		<GlassButton
			onClick={handleShuffle}
			disabled={!videos.length}
			variant={variant}
			icon={
				<Shuffle
					className='size-[14rem] md:size-[16rem]'
					aria-hidden='true'
				/>
			}
			className={
				variant === 'solid' ? PILL_CLASS : 'gap-[8rem] text-[12rem] md:gap-[16rem] md:text-[14rem]'
			}
		>
			{t('playlists.shuffle')}
		</GlassButton>
	)
}
