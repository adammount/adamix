import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { useProfile } from '@/entities/user'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { VerifiedIcon } from '@/shared/ui/verified-icon'

import { ActionButton } from '../action-button'
import { AdminRow } from '../admin-row'
import { adminService } from '../admin.service'
import type { IAdminUser } from '../admin.types'

export function UserRow({ user }: { user: IAdminUser }) {
	const t = useTranslations()
	const format = useFormat()
	const { profile } = useProfile()
	const { id, email, channel, isBlocked } = user
	const name = user.name || email
	const isAdmin = user.role === 'ADMIN'
	const isOwn = profile?.id === id

	return (
		<AdminRow
			actions={
				<>
					{channel && (
						<ActionButton
							label={channel.isVerified ? t('admin.unverify') : t('admin.verify')}
							action={() => adminService.updateUser(id, { isVerified: !channel.isVerified })}
						/>
					)}
					{!isOwn && (
						<>
							<ActionButton
								label={isAdmin ? t('admin.removeAdmin') : t('admin.makeAdmin')}
								action={() => adminService.updateUser(id, { role: isAdmin ? 'USER' : 'ADMIN' })}
								confirmation={isAdmin ? undefined : t('admin.grantText', { name })}
							/>
							<ActionButton
								label={isBlocked ? t('admin.unblock') : t('admin.block')}
								action={() => adminService.updateUser(id, { isBlocked: !isBlocked })}
								confirmation={isBlocked ? undefined : t('admin.blockText', { name })}
							/>
						</>
					)}
				</>
			}
		>
			<p className='flex flex-wrap items-center gap-x-[8rem] text-[14rem] font-semibold text-white'>
				{channel ? (
					<Link
						href={PAGE.CHANNEL(channel.slug)}
						className='break-all hover-desktop:text-accent'
					>
						{name}
					</Link>
				) : (
					<span className='break-all'>{name}</span>
				)}
				{channel?.isVerified && <VerifiedIcon className='size-[10rem]' />}
				{isAdmin && <span className='text-[12rem] text-accent'>{t('admin.isAdmin')}</span>}
				{isBlocked && <span className='text-[12rem] text-danger'>{t('admin.isBlocked')}</span>}
			</p>
			<p className='break-all'>{email}</p>
			<p className='flex flex-wrap gap-x-[12rem]'>
				<span>{t('admin.joined', { date: format.fullDate(user.createdAt) })}</span>
				{channel && (
					<>
						<span>{format.count('videos', channel._count.videos)}</span>
						<span>{format.count('subscribers', channel._count.subscribers)}</span>
					</>
				)}
			</p>
		</AdminRow>
	)
}
