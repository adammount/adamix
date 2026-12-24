import type { PropsWithChildren } from 'react'

import { Layout } from '../_layout/layout'

export default function MainLayout({ children }: PropsWithChildren) {
	return <Layout>{children}</Layout>
}
