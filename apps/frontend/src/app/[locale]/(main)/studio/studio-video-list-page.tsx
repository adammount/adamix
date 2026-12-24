'use client'

import { Plus } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { PageHeading } from '@/shared/ui/page-heading'

import { StudioVideoList } from './studio-video-list'

export function StudioVideoListPage() {
	const t = useTranslations()

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<div className='flex items-center justify-between gap-[16rem]'>
				<PageHeading className='text-[30rem] md:text-[36rem]'>{t('studio.content')}</PageHeading>
				<Link
					href={STUDIO_PAGE.UPLOAD_VIDEO}
					className='primary-action flex shrink-0 items-center gap-[8rem] px-[17rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
				>
					<Plus
						className='size-[14rem] md:size-[16rem]'
						aria-hidden='true'
					/>
					{t('layout.uploadVideo')}
				</Link>
			</div>
			<StudioVideoList />
		</section>
	)
}
