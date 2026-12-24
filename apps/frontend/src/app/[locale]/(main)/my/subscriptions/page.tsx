import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { SubscriptionsContent } from './subscriptions-content'

export const generateMetadata = createPageMetadata('subscriptions', NO_INDEX_PAGE)

export default function SubsPage() {
	return <SubscriptionsContent />
}
