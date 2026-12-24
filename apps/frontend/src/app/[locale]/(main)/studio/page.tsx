import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { StudioVideoListPage } from './studio-video-list-page'

export const generateMetadata = createPageMetadata('studio', NO_INDEX_PAGE)

export default function StudioPage() {
	return <StudioVideoListPage />
}
