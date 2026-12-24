import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

import { SubscribeButton } from '@/features/subscribe'

import type { IChannelDetail } from '@/entities/channel'

import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { useFormat } from '@/shared/i18n/use-format'
import { getAvatarUrl, getPlaceholderImage } from '@/shared/lib/get-placeholder-image'
import { PageHeading } from '@/shared/ui/page-heading'
import { VerifiedIcon } from '@/shared/ui/verified-icon'

const OWNER_LINKS = [
	{ href: STUDIO_PAGE.DASHBOARD, label: 'channel.dashboard' },
	{ href: STUDIO_PAGE.SETTINGS, label: 'channel.customize' },
	{ href: STUDIO_PAGE.HOME, label: 'channel.manage' }
] as const

function OwnerLinks() {
	const t = useTranslations()
	return OWNER_LINKS.map(({ href, label }) => (
		<Link
			key={href}
			href={href}
			className='glass-pill h-[36rem] shrink-0 rounded-full px-[17rem] text-[12rem] md:h-[44rem] md:rounded-[24rem] md:px-[21rem] md:text-[14rem]'
		>
			{t(label)}
		</Link>
	))
}

export function ChannelHeader({ channel }: { channel: IChannelDetail }) {
	const format = useFormat()
	return (
		<div className='flex flex-col'>
			<div className='relative z-0 -mx-[8rem] h-[160rem] overflow-hidden rounded-[24rem] md:mx-0 md:h-[192rem] md:rounded-[40rem]'>
				<Image
					src={channel.bannerUrl || getPlaceholderImage(`${channel.slug}-banner`, 1172, 192)}
					alt=''
					fill
					sizes='1172px'
					className='object-cover'
					priority
				/>
			</div>

			<div className='relative z-10 -mt-[44rem] flex flex-col gap-[8rem] px-[8rem] md:-mt-[44rem] md:flex-row md:items-end md:justify-between md:px-[16rem]'>
				<div className='flex items-end gap-[8rem] md:gap-[16rem]'>
					<div className='size-[64rem] shrink-0 rounded-full border-4 border-white-25 bg-bg p-[4rem] backdrop-blur-[8rem] md:size-[128rem] md:border-[10rem] md:p-[10rem]'>
						<div className='relative size-full overflow-hidden rounded-full'>
							<Image
								src={getAvatarUrl(channel.avatarUrl, channel.slug, 128)}
								alt=''
								fill
								sizes='128px'
								className='object-cover'
							/>
						</div>
					</div>
					<div className='flex flex-col gap-[4rem] pb-[8rem]'>
						<PageHeading className='flex items-center gap-[8rem] text-[24rem] leading-[24rem] text-white md:text-[36rem] md:leading-[40rem]'>
							{channel.user.name}
							{channel.isVerified && <VerifiedIcon className='size-[16rem] md:size-[20rem]' />}
						</PageHeading>
						<p className='text-[12rem] leading-[16rem] text-white-60 md:text-[14rem] md:leading-[20rem]'>
							{format.count('subscribers', channel._count.subscribers)}
						</p>
					</div>
				</div>

				<div className='-ml-[4rem] -mr-[8rem] flex items-end gap-[8rem] overflow-x-auto pb-[8rem] pl-[4rem] pr-[8rem] pt-[4rem] [scrollbar-width:none] md:ml-0 md:mr-0 md:flex-wrap md:overflow-visible md:pb-[28rem] md:pl-0 md:pr-0 md:pt-0 [&::-webkit-scrollbar]:hidden'>
					<SubscribeButton
						slug={channel.slug}
						ownerContent={<OwnerLinks />}
						className='rounded-full px-[17rem] md:rounded-[24rem]'
					/>
				</div>
			</div>
		</div>
	)
}
