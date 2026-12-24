'use client'

import { Edit, ExternalLink, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'

import type { IVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { Presence } from '@/shared/ui/presence'

import { DeleteVideoModal } from './delete-video-modal'
import { VisibilityButton } from './visibility-button'

export function StudioActions({ video }: { video: IVideo }) {
	const t = useTranslations()
	const [isDeleting, setIsDeleting] = useState(false)

	return (
		<div className='flex shrink-0 items-center gap-[12rem]'>
			<VisibilityButton video={video} />
			<Link
				href={PAGE.VIDEO(video.publicId)}
				className='glass-icon-btn text-white-60 hover-desktop:text-white'
				target='_blank'
				title={t('studio.openNewTab')}
				aria-label={t('studio.openInNewTab', { title: video.title })}
			>
				<ExternalLink
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</Link>
			<Link
				href={STUDIO_PAGE.EDIT_VIDEO(video.id)}
				className='glass-icon-btn text-accent hover-desktop:bg-surface-hover'
				title={t('studio.editVideo')}
				aria-label={t('studio.editNamed', { title: video.title })}
			>
				<Edit
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</Link>
			<button
				type='button'
				onClick={() => setIsDeleting(true)}
				className='glass-icon-btn text-danger hover-desktop:bg-surface-hover'
				title={t('studio.deleteVideo')}
				aria-label={t('studio.deleteNamed', { title: video.title })}
			>
				<Trash2
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</button>

			<Presence>
				{isDeleting && (
					<DeleteVideoModal
						video={video}
						onClose={() => setIsDeleting(false)}
					/>
				)}
			</Presence>
		</div>
	)
}
