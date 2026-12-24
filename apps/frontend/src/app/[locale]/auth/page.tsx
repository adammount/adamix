import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { Auth } from './auth'

export const generateMetadata = createPageMetadata('auth', NO_INDEX_PAGE)

export default function AuthPage() {
	return <Auth />
}
