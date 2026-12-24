import { NO_INDEX_PAGE } from '@/shared/config/seo'
import { createPageMetadata } from '@/shared/i18n/page-metadata'

import { ResetPassword } from './reset-password'

export const generateMetadata = createPageMetadata('newPassword', {
	referrer: 'no-referrer',
	...NO_INDEX_PAGE
})

interface Props {
	searchParams: Promise<{ token?: string | string[] }>
}

export default async function ResetPasswordPage({ searchParams }: Props) {
	const { token } = await searchParams

	return <ResetPassword token={typeof token === 'string' ? token : ''} />
}
