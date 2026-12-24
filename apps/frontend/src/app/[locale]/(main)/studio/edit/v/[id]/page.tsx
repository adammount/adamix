import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'
import type { TPageIdProp } from '@/shared/types/page.types'

import { EditVideoForm } from './edit-video-form'

export const generateMetadata = createPageMetadata('editVideo', NO_INDEX_PAGE)

export default async function EditVideoPage({ params }: TPageIdProp) {
	const { id } = await params

	return <EditVideoForm id={id} />
}
