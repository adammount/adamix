import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { ForgotPassword } from './forgot-password'

export const generateMetadata = createPageMetadata('recovery', NO_INDEX_PAGE)

export default function ForgotPasswordPage() {
	return <ForgotPassword />
}
