import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { HistoryContent } from './history-content'

export const generateMetadata = createPageMetadata('history', NO_INDEX_PAGE)

export default function Page() {
	return <HistoryContent />
}
