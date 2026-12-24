import Image from 'next/image'
import Link from 'next/link'

import { ChannelName } from '@/entities/channel'
import type { IVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { getAvatarUrl } from '@/shared/lib/get-placeholder-image'
import { Avatar } from '@/shared/ui/avatar'

interface Props {
	video: IVideo
	isPriority: boolean
}

export function TrendingCard({ video, isPriority }: Props) {
	const format = useFormat()
	return (
		<Link
			href={PAGE.VIDEO(video.publicId)}
			className='group relative flex h-[184rem] w-[324rem] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[16rem] md:rounded-[24rem]'
		>
			<Image
				src={video.thumbnailUrl}
				alt=''
				fill
				sizes='324px'
				className='object-cover transition-transform duration-500 group-hover:scale-105'
				priority={isPriority}
			/>

			<div className='relative flex h-[67rem] flex-col justify-center gap-[4rem] bg-bg/70 px-[8rem] backdrop-blur-[8rem]'>
				<h3 className='line-clamp-1 font-heading text-[14rem] font-semibold text-white'>
					{video.title}
				</h3>
				<div className='flex items-center gap-[4rem]'>
					<Avatar
						src={getAvatarUrl(video.channel?.avatarUrl, video.channel?.slug || video.id, 56)}
						name={video.channel?.user?.name}
						size={28}
					/>
					<div className='flex flex-col gap-[2rem]'>
						<ChannelName
							channel={video.channel}
							className='text-[12rem] leading-[16rem] text-white'
							verifiedClassName='size-[8rem]'
						/>
						<span className='text-[12rem] leading-[16rem] text-white-60'>
							{format.count('views', video.viewsCount)}
						</span>
					</div>
				</div>
			</div>
		</Link>
	)
}
