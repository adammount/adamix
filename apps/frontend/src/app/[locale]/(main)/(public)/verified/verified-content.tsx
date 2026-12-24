'use client'

import { CircleCheck } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { PageHeading } from '@/shared/ui/page-heading'

export function VerifiedContent() {
	const t = useTranslations()

	return (
		<div className='flex flex-col items-center gap-[16rem] pt-[96rem] text-center'>
			<CircleCheck
				className='size-[60rem] text-accent'
				aria-hidden='true'
			/>
			<PageHeading>{t('auth.verifiedText')}</PageHeading>
		</div>
	)
}
