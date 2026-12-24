import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { LikedVideosContent } from './liked-videos-content'

export const generateMetadata = createPageMetadata('likedVideos', NO_INDEX_PAGE)

export default function Page() {
	return <LikedVideosContent />
}
