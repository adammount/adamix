import { LogIn } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { useAuth } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'

import { HeaderAvatar } from './header-avatar'

export function HeaderProfile() {
	const t = useTranslations()
	const { isLoggedIn } = useAuth()

	if (isLoggedIn) return <HeaderAvatar />

	return (
		<Link
			href={PAGE.AUTH}
			aria-label={t('layout.signIn')}
			className='flex size-[26rem] items-center justify-center text-white opacity-80 transition-fast hover-desktop:opacity-100 md:size-[20rem]'
		>
			<LogIn
				className='size-[16rem]'
				aria-hidden='true'
			/>
		</Link>
	)
}
