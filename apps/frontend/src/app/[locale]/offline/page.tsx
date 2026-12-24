import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { OfflineContent } from './offline-content'

export const generateMetadata = createPageMetadata('offline')

export default function OfflinePage() {
	return <OfflineContent />
}
