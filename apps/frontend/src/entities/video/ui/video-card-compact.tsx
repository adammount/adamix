import Link from 'next/link'

import { ChannelName } from '@/entities/channel'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { VideoThumbnail } from '@/shared/ui/video-thumbnail'

import type { IVideo } from '../model/video.types'

export function VideoCardCompact({ video }: { video: IVideo }) {
	const format = useFormat()
	return (
		<Link
			href={PAGE.VIDEO(video.publicId)}
			className='animate-fade-in group flex flex-col gap-[4rem] overflow-hidden rounded-[20rem] glass px-[12rem] pb-[16rem] pt-[8rem] transition-base hover-desktop:bg-surface-hover md:h-[202rem] md:rounded-[28rem] md:p-[8rem]'
		>
			<VideoThumbnail
				src={video.thumbnailUrl}
				alt={video.title}
				sizes='(max-width: 767px) 100vw, 212px'
				rounded='rounded-[16rem] md:rounded-[20rem]'
				className='h-[198rem] w-full md:h-[120rem]'
			/>
			<div className='flex flex-col gap-[2rem]'>
				<h3 className='line-clamp-1 font-heading text-[14rem] font-semibold text-white'>
					{video.title}
				</h3>
				<ChannelName
					channel={video.channel}
					className='text-[12rem] leading-[16rem] text-white-60'
					verifiedClassName='size-[6rem]'
				/>
				<span className='text-[12rem] leading-[16rem] text-white-60'>
					{format.count('views', video.viewsCount)}
				</span>
			</div>
		</Link>
	)
}
