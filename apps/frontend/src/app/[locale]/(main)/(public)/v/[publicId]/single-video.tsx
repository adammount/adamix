'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'

import { LikeButton } from '@/features/like'
import { ReportButton } from '@/features/report'
import { SaveToPlaylist } from '@/features/save-to-playlist'
import { VideoPlayer } from '@/features/video-player'

import { useUserSettings } from '@/entities/user'
import { type ISingleVideo, getPreferredQuality } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'

import { DownloadButton } from './download-button'
import { useUpdateViews } from './use-update-views'
import { VideoAside } from './video-aside'
import { VideoChannel } from './video-channel'

const DynamicComments = dynamic(() => import('./comments/comments').then(mod => mod.Comments))

interface Props {
	video: ISingleVideo
}

const QUEUE_LIMIT = 20

export function SingleVideo({ video }: Props) {
	const t = useTranslations()
	const format = useFormat()
	const [isTheaterMode, setIsTheaterMode] = useState(false)
	const router = useRouter()
	const searchParams = useSearchParams()
	const { settings } = useUserSettings()

	const { startTime, handlePositionChange } = useUpdateViews(video)

	const shouldAutoPlay = searchParams.get('autoplay') === '1'

	const watchedIds = searchParams.get('queue')?.split(',') ?? []

	const nextVideo = video.similarVideos.find(
		item => item.publicId !== video.publicId && !watchedIds.includes(item.publicId)
	)

	const handleEnded = () => {
		if (!settings?.autoplay || !nextVideo) return

		const queue = [...watchedIds, video.publicId].slice(-QUEUE_LIMIT).join(',')
		router.push(`${PAGE.VIDEO(nextVideo.publicId)}?autoplay=1&queue=${queue}`)
	}

	return (
		<section className='flex flex-col items-start gap-[12rem] md:flex-row md:gap-[16rem]'>
			<div className='flex w-full min-w-0 flex-1 flex-col gap-[12rem]'>
				<VideoPlayer
					fileName={video.videoFileName}
					toggleTheaterMode={() => setIsTheaterMode(!isTheaterMode)}
					maxResolution={video.maxResolution}
					onEnded={handleEnded}
					shouldAutoPlay={shouldAutoPlay}
					preferredQuality={getPreferredQuality(video.maxResolution, settings)}
					startTime={startTime}
					onPositionChange={handlePositionChange}
				/>

				<div className='flex flex-col gap-[12rem] px-[8rem] md:px-0'>
					<div className='flex flex-col gap-[6rem] md:flex-row md:items-start md:justify-between md:gap-[16rem]'>
						<div className='flex min-w-0 flex-col gap-[2rem]'>
							<h1 className='max-w-[500rem] font-heading text-[22rem] font-semibold text-white md:text-[30rem]'>
								{video.title}
							</h1>
							<p className='text-[12rem] leading-[16rem] text-white-60'>
								{format.count('views', video.viewsCount)}
							</p>
						</div>
						<div className='flex shrink-0 flex-wrap items-start justify-end gap-[8rem] md:gap-[12rem]'>
							<ReportButton
								target={{ videoId: video.id }}
								label={t('report.title')}
								className='glass-pill size-[36rem] shrink-0 justify-center p-0 md:size-[44rem]'
							/>
							<DownloadButton video={video} />
							<SaveToPlaylist videoId={video.id} />
							<LikeButton video={video} />
						</div>
					</div>

					<VideoChannel video={video} />

					<DynamicComments video={video} />
				</div>
			</div>

			<div
				inert={isTheaterMode}
				className={cn(
					'grid shrink-0 self-stretch overflow-hidden transition-all duration-400 md:self-auto',
					isTheaterMode
						? 'grid-rows-[0fr] opacity-0 md:-ml-[16rem] md:w-0'
						: 'grid-rows-[1fr] md:w-[360rem]'
				)}
			>
				<div className='min-h-0 min-w-0'>
					<VideoAside video={video} />
				</div>
			</div>
		</section>
	)
}
