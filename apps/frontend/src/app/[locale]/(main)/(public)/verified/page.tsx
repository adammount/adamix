import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { VerifiedContent } from './verified-content'

export const generateMetadata = createPageMetadata('verified', NO_INDEX_PAGE)

export default function VerifiedPage() {
	return <VerifiedContent />
}
