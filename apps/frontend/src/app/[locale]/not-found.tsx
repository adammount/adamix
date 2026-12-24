'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { PAGE } from '@/shared/config/public-page'

export default function NotFoundPage() {
	const t = useTranslations()
	return (
		<div className='flex min-h-[calc(100dvh-120rem)] flex-col items-center justify-center gap-[16rem] text-center'>
			<h1 className='font-heading text-[120rem] font-bold leading-none text-white'>404</h1>
			<p className='text-[18rem] text-white-60'>{t('errors.pageNotFound')}</p>
			<Link
				href={PAGE.HOME}
				className='glass-action mt-[8rem]'
			>
				{t('errors.backHome')}
			</Link>
		</div>
	)
}
