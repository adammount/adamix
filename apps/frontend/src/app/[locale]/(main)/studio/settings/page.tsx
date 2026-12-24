import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { SettingsForm } from './settings-form'

export const generateMetadata = createPageMetadata('settings', NO_INDEX_PAGE)

export default function SettingsPage() {
	return <SettingsForm />
}
