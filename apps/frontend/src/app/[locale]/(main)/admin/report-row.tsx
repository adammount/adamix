import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'

import { ActionButton } from './action-button'
import { AdminRow } from './admin-row'
import { adminService } from './admin.service'
import type { IReport } from './admin.types'

export function ReportRow({ report }: { report: IReport }) {
	const t = useTranslations()
	const format = useFormat()
	const { video, comment } = report
	const reportedVideo = video ?? comment?.video
	const getName = (name?: string | null) => name || t('common.anonymous')

	return (
		<AdminRow
			actions={
				<>
					{video && (
						<ActionButton
							label={t('admin.hideVideo')}
							action={() => adminService.setVideoBlocked(video.id, true)}
						/>
					)}
					{comment && (
						<ActionButton
							label={t('admin.deleteComment')}
							action={() => adminService.deleteComment(comment.id)}
						/>
					)}
					<ActionButton
						label={t('admin.dismiss')}
						action={() => adminService.dismissReport(report.id)}
					/>
				</>
			}
		>
			<p className='text-[14rem] font-semibold text-white'>
				{t(`report.reasons.${report.reason}`)}
			</p>
			{reportedVideo && (
				<Link
					href={PAGE.VIDEO(reportedVideo.publicId)}
					className='line-clamp-1 self-start text-accent hover-desktop:underline'
				>
					{reportedVideo.title}
				</Link>
			)}
			{comment && (
				<p className='break-words'>
					{t('admin.commentOf', { name: getName(comment.user.name) })}: “{comment.text}”
				</p>
			)}
			{report.text && <p className='break-words text-white'>{report.text}</p>}
			<p>
				{t('admin.from', { name: getName(report.user.name) })} ·{' '}
				{format.relativeDate(report.createdAt)}
			</p>
		</AdminRow>
	)
}
