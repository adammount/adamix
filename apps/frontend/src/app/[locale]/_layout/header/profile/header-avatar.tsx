import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { useProfile } from '@/entities/user'

import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { getAvatarUrl } from '@/shared/lib/get-placeholder-image'
import { Avatar } from '@/shared/ui/avatar'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'
import { VerifiedIcon } from '@/shared/ui/verified-icon'

export function HeaderAvatar() {
	const t = useTranslations()
	const { profile, isLoading } = useProfile()

	if (isLoading)
		return <SkeletonLoader className='mb-0 size-[28rem] rounded-full md:size-[32rem]' />

	return (
		<div className='relative shrink-0'>
			<Link
				href={STUDIO_PAGE.SETTINGS}
				className='block'
				aria-label={t('layout.channelSettings')}
			>
				<Avatar
					src={getAvatarUrl(profile?.channel?.avatarUrl, 'avatar', 64)}
					size={32}
					sizeClassName='size-[28rem] md:size-[32rem]'
				/>
			</Link>

			{profile?.channel?.isVerified && (
				<VerifiedIcon className='absolute -right-[2rem] -top-[2rem] size-[10rem]' />
			)}
		</div>
	)
}
