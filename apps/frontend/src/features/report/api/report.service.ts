import type { Messages } from 'next-intl'

import { instance } from '@/shared/api/axios'

export type ReportReason = keyof Messages['report']['reasons']

export type ReportTarget = { videoId: string } | { commentId: string }

interface IReport {
	reason: ReportReason
	text?: string
}

class ReportService {
	create(target: ReportTarget, report: IReport) {
		return instance.post('/reports', { ...target, ...report })
	}
}

export const reportService = new ReportService()
