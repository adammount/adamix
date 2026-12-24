import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

import type { IStudioVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { useFormat } from '@/shared/i18n/use-format'
import { processHtmlContent } from '@/shared/lib/process-html-content'
import { stripHtml } from '@/shared/lib/strip-html'

import { StudioActions } from './studio-actions'

interface Props {
	video: IStudioVideo
}

export function StudioVideoItem({ video }: Props) {
	const t = useTranslations()
	const format = useFormat()
	const { preview } = processHtmlContent(video.description, 1)

	return (
		<div className='animate-fade-in flex flex-col gap-[12rem] rounded-[20rem] glass p-[12rem] md:flex-row md:items-center md:gap-[16rem] md:rounded-[28rem]'>
			<Link
				href={PAGE.VIDEO(video.publicId)}
				target='_blank'
				className='relative aspect-video w-full shrink-0 overflow-hidden rounded-[16rem] md:aspect-auto md:h-[116rem] md:w-[206rem] md:rounded-[20rem]'
			>
				<Image
					src={video.thumbnailUrl}
					fill
					sizes='(max-width: 767px) 100vw, 206px'
					alt={t('studio.open', { title: video.title })}
					className='object-cover'
				/>
			</Link>

			<div className='flex min-w-0 flex-1 flex-col gap-[4rem]'>
				<Link
					href={STUDIO_PAGE.EDIT_VIDEO(video.id)}
					className='line-clamp-1 font-heading text-[18rem] text-white transition-fast hover-desktop:text-accent'
				>
					{video.title}
				</Link>
				<div className='line-clamp-1 text-[12rem] text-white-60'>{stripHtml(preview)}</div>
				<div className='mt-[4rem] flex flex-wrap gap-x-[16rem] gap-y-[2rem] text-[12rem] text-white-60'>
					{!video.isPublic && <span className='text-accent'>{t('common.private')}</span>}
					{video.isBlocked && <span className='text-danger'>{t('common.blocked')}</span>}
					<span>{format.fullDate(video.createdAt)}</span>
					<span>{format.count('views', video.viewsCount)}</span>
					<span>{format.count('comments', video._count.comments)}</span>
					<span>{format.count('likes', video._count.likes)}</span>
				</div>
			</div>

			<StudioActions video={video} />
		</div>
	)
}
