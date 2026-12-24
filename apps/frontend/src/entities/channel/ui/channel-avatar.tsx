import Image from 'next/image'

import { getAvatarUrl } from '@/shared/lib/get-placeholder-image'

import type { IChannel } from '../model/channel.types'

export function ChannelAvatar({ channel }: { channel: IChannel }) {
	return (
		<div className='size-[48rem] shrink-0 rounded-full border border-white-15 bg-surface p-[3rem]'>
			<div className='relative size-full overflow-hidden rounded-full'>
				<Image
					src={getAvatarUrl(channel.avatarUrl, channel.slug, 96)}
					alt=''
					fill
					sizes='48px'
					className='object-cover'
				/>
			</div>
		</div>
	)
}
