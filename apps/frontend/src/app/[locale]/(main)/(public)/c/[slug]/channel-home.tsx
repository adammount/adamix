import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

import type { IVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { stripHtml } from '@/shared/lib/strip-html'
import { transformDuration } from '@/shared/lib/transform-duration'
import { DurationBadge } from '@/shared/ui/duration-badge'
import { EmptyState } from '@/shared/ui/empty-state'
import { PlayOverlay } from '@/shared/ui/play-overlay'
import { VideoThumbnail } from '@/shared/ui/video-thumbnail'

function UploadRow({ video }: { video: IVideo }) {
	const format = useFormat()
	return (
		<Link
			href={PAGE.VIDEO(video.publicId)}
			className='group flex items-start gap-[8rem]'
		>
			<VideoThumbnail
				src={video.thumbnailUrl}
				alt={video.title}
				sizes='180px'
				rounded='rounded-[16rem]'
				className='h-[101rem] w-[180rem] shrink-0'
			>
				<DurationBadge className='bottom-[8rem] right-[8rem]'>
					{transformDuration(video.duration)}
				</DurationBadge>
			</VideoThumbnail>
			<div className='flex min-w-0 flex-1 flex-col gap-[4rem] self-stretch'>
				<h3 className='line-clamp-2 font-heading text-[14rem] font-semibold text-white'>
					{video.title}
				</h3>
				<div className='flex items-center gap-[4rem] text-[12rem] leading-[16rem] text-white-60'>
					<span>{format.count('views', video.viewsCount)}</span>
					<span className='size-[4rem] rounded-full bg-white-60' />
					<span>{format.fullDate(video.createdAt)}</span>
				</div>
			</div>
		</Link>
	)
}

export function ChannelHome({ videos }: { videos: IVideo[] }) {
	const t = useTranslations()
	const format = useFormat()
	const featured = videos[0]
	const recent = videos.slice(0, 3)

	if (!featured) {
		return <EmptyState title={t('channel.noVideos')} />
	}

	return (
		<div className='grid grid-cols-1 items-start gap-[16rem] md:grid-cols-3 md:gap-[32rem]'>
			<div className='md:col-span-2'>
				<div className='glass flex flex-col gap-[12rem] rounded-[24rem] p-[13rem] backdrop-blur-[16rem] md:flex-row md:gap-[16rem] md:rounded-[40rem] md:p-[17rem]'>
					<Link
						href={PAGE.VIDEO(featured.publicId)}
						className='group relative aspect-video w-full shrink-0 overflow-hidden rounded-[20rem] md:aspect-auto md:h-[236rem] md:w-[420rem] md:rounded-[24rem]'
					>
						<Image
							src={featured.thumbnailUrl}
							alt={featured.title}
							fill
							sizes='420px'
							className='object-cover transition-transform duration-500 group-hover:scale-105'
						/>
						<PlayOverlay />
					</Link>
					<div className='flex min-w-0 flex-1 flex-col gap-[8rem]'>
						<div className='flex flex-col gap-[4rem]'>
							<h2 className='line-clamp-2 font-heading text-[18rem] text-white'>
								{featured.title}
							</h2>
							<div className='flex items-center gap-[8rem] text-[12rem] text-white-60'>
								<span>{format.count('views', featured.viewsCount)}</span>
								<span className='size-[4rem] rounded-full bg-white-60' />
								<span>{format.fullDate(featured.createdAt)}</span>
							</div>
						</div>
						<p className='line-clamp-4 text-[14rem] leading-[22rem] text-white-60'>
							{stripHtml(featured.description)}
						</p>
					</div>
				</div>
			</div>

			<div className='flex flex-col gap-[12rem] rounded-[24rem] border border-white-15 bg-surface px-[12rem] py-[16rem] md:rounded-[32rem] md:p-[16rem]'>
				<h2 className='font-heading text-[18rem] text-white'>{t('channel.recentUploads')}</h2>
				<span className='divider' />
				{recent.map(video => (
					<UploadRow
						key={video.id}
						video={video}
					/>
				))}
			</div>
		</div>
	)
}
