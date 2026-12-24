import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'
import type { TPageIdProp } from '@/shared/types/page.types'

import { PlaylistContent } from './playlist-content'

export const generateMetadata = createPageMetadata('playlist', NO_INDEX_PAGE)

export default async function Page({ params }: TPageIdProp) {
	const { id } = await params

	return <PlaylistContent id={id} />
}
