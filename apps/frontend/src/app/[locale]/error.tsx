'use client'

import { useTranslations } from 'next-intl'

import { GlassButton } from '@/shared/ui/glass-button'

export default function ErrorPage({ reset }: { reset: () => void }) {
	const t = useTranslations()
	return (
		<div
			role='alert'
			className='flex min-h-screen flex-col items-center justify-center gap-[16rem] text-center'
		>
			<h1 className='font-heading text-[30rem] text-white'>{t('errors.unknown')}</h1>
			<GlassButton
				variant='solid'
				onClick={reset}
			>
				{t('errors.tryAgain')}
			</GlassButton>
		</div>
	)
}
