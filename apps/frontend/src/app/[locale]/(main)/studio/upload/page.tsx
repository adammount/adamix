import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { UploadVideoMain } from './upload-video-main'

export const generateMetadata = createPageMetadata('uploadVideo', NO_INDEX_PAGE)

export default function UploadVideoPage() {
	return <UploadVideoMain />
}
