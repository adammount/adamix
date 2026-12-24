'use client'

import { useTranslations } from 'next-intl'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useFormat } from '@/shared/i18n/use-format'
import { uniqueById } from '@/shared/lib/unique-by-id'

import { ActionButton } from '../action-button'
import { AdminList } from '../admin-list'
import { AdminRow } from '../admin-row'
import { adminService } from '../admin.service'

const LIMIT = 20

export function AdminFeedback() {
	const t = useTranslations()
	const format = useFormat()

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.ADMIN_FEEDBACK,
		queryFn: page => adminService.getFeedback({ page, limit: LIMIT })
	})
	const feedback = uniqueById(pages.flatMap(page => page.feedback))

	return (
		<AdminList
			query={query}
			isEmpty={!feedback.length}
			emptyTitle={t('admin.noFeedback')}
		>
			{feedback.map(({ id, text, user, createdAt }) => (
				<AdminRow
					key={id}
					actions={
						<ActionButton
							label={t('common.delete')}
							action={() => adminService.deleteFeedback(id)}
						/>
					}
				>
					<p className='whitespace-pre-wrap break-words text-[14rem] text-white'>{text}</p>
					<p className='break-all'>
						{user ? `${user.name ?? ''} ${user.email}`.trim() : t('admin.anonymousFeedback')} ·{' '}
						{format.relativeDate(createdAt)}
					</p>
				</AdminRow>
			))}
		</AdminList>
	)
}
