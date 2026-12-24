import { Suspense } from 'react'

import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { SearchContent } from './search-content'

export const generateMetadata = createPageMetadata('search', NO_INDEX_PAGE)

export default function SearchPage() {
	return (
		<Suspense>
			<SearchContent />
		</Suspense>
	)
}
