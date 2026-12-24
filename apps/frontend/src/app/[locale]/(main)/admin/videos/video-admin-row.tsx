import { useTranslations } from 'next-intl'
import Link from 'next/link'

import type { IVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'

import { ActionButton } from '../action-button'
import { AdminRow } from '../admin-row'
import { adminService } from '../admin.service'

export function VideoAdminRow({ video }: { video: IVideo }) {
	const t = useTranslations()
	const format = useFormat()
	const { id, title, isBlocked, isPublic, channel } = video

	return (
		<AdminRow
			actions={
				<>
					<ActionButton
						label={isBlocked ? t('admin.showVideo') : t('admin.hideVideo')}
						action={() => adminService.setVideoBlocked(id, !isBlocked)}
					/>
					<ActionButton
						label={t('admin.deleteVideo')}
						action={() => adminService.deleteVideo(id)}
						confirmation={t('admin.deleteVideoText', { title })}
					/>
				</>
			}
		>
			<Link
				href={PAGE.VIDEO(video.publicId)}
				className='self-start text-[14rem] font-semibold text-white hover-desktop:text-accent'
			>
				{title}
			</Link>
			<p className='flex flex-wrap gap-x-[12rem]'>
				{isBlocked && <span className='text-danger'>{t('common.blocked')}</span>}
				{!isPublic && <span className='text-accent'>{t('common.private')}</span>}
				<span>{channel.user?.name || t('common.anonymous')}</span>
				<span>{format.fullDate(video.createdAt)}</span>
				<span>{format.count('views', video.viewsCount)}</span>
			</p>
		</AdminRow>
	)
}
