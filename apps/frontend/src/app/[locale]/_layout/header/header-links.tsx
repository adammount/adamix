import { Upload, Video } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'

import { STUDIO_PAGE } from '@/shared/config/studio-page'

export function HeaderLinks() {
	const t = useTranslations()
	return (
		<div className='flex items-center justify-center gap-[8rem]'>
			<Link
				href={STUDIO_PAGE.UPLOAD_VIDEO}
				className='flex size-[26rem] items-center justify-center text-white opacity-80 transition-fast hover-desktop:opacity-100 md:size-[20rem]'
				aria-label={t('layout.uploadVideo')}
			>
				<Upload
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</Link>
			<Link
				href={STUDIO_PAGE.HOME}
				className='flex size-[26rem] items-center justify-center text-white opacity-80 transition-fast hover-desktop:opacity-100 md:size-[20rem]'
				aria-label={t('layout.studio')}
			>
				<Video
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</Link>
		</div>
	)
}
