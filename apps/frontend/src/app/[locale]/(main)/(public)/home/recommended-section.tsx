'use client'

import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'

import { VideoGridSkeleton } from '@/entities/video'

const DynamicRecommendedList = dynamic(
	() => import('./recommended-list').then(mod => mod.RecommendedList),
	{
		ssr: false,
		loading: () => <VideoGridSkeleton variant='compact' />
	}
)

export function RecommendedSection() {
	const t = useTranslations()
	return (
		<section className='flex flex-col gap-[8rem] pb-[20rem]'>
			<h2 className='font-heading text-[18rem] text-white/80'>{t('catalog.recommended')}</h2>
			<DynamicRecommendedList />
		</section>
	)
}
