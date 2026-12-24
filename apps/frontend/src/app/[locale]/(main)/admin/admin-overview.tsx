'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useFormat } from '@/shared/i18n/use-format'
import { uniqueById } from '@/shared/lib/unique-by-id'

import { AdminList } from './admin-list'
import { adminService } from './admin.service'
import { ReportRow } from './report-row'

const LIMIT = 20
const METRICS = ['users', 'videos', 'comments', 'reports', 'feedback'] as const

export function AdminOverview() {
	const t = useTranslations()
	const format = useFormat()

	const { data: overview } = useQuery({
		queryKey: QUERY_KEYS.ADMIN_OVERVIEW,
		queryFn: () => adminService.getOverview()
	})
	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.ADMIN_REPORTS,
		queryFn: page => adminService.getReports({ page, limit: LIMIT })
	})
	const reports = uniqueById(pages.flatMap(page => page.reports))

	return (
		<div className='flex flex-col gap-[16rem] md:gap-[24rem]'>
			<dl className='grid grid-cols-2 gap-[12rem] md:grid-cols-5'>
				{METRICS.map(metric => (
					<div
						key={metric}
						className='glass flex flex-col gap-[4rem] rounded-[20rem] p-[16rem] md:rounded-[28rem]'
					>
						<dt className='text-[12rem] text-white-60'>{t(`admin.${metric}`)}</dt>
						<dd className='font-heading text-[24rem] text-white'>
							{overview ? format.number(overview[metric]) : '…'}
						</dd>
					</div>
				))}
			</dl>

			<h2 className='font-heading text-[20rem] text-white md:text-[24rem]'>{t('admin.reports')}</h2>
			<AdminList
				query={query}
				isEmpty={!reports.length}
				emptyTitle={t('admin.noReports')}
			>
				{reports.map(report => (
					<ReportRow
						key={report.id}
						report={report}
					/>
				))}
			</AdminList>
		</div>
	)
}
