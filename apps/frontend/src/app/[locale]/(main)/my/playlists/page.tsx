import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { PlaylistsContent } from './playlists-content'

export const generateMetadata = createPageMetadata('playlists', NO_INDEX_PAGE)

export default function Page() {
	return <PlaylistsContent />
}
