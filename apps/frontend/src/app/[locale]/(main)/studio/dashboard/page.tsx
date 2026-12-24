import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { DashboardContent } from './dashboard-content'

export const generateMetadata = createPageMetadata('dashboard', NO_INDEX_PAGE)

export default function DashboardPage() {
	return <DashboardContent />
}
