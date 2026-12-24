import type { PropsWithChildren } from 'react'

import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { AdminLayout } from './admin-layout'

export const generateMetadata = createPageMetadata('admin', NO_INDEX_PAGE)

export default function Layout({ children }: PropsWithChildren) {
	return <AdminLayout>{children}</AdminLayout>
}
