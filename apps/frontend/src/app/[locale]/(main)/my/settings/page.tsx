import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { SettingsContent } from './settings-content'

export const generateMetadata = createPageMetadata('settings', NO_INDEX_PAGE)

export default function Page() {
	return <SettingsContent />
}
