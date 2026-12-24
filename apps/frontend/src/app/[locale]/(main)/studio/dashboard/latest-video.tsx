import cn from 'clsx'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

import type { IDashboard } from '@/entities/channel'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { transformDuration } from '@/shared/lib/transform-duration'
import { PlayOverlay } from '@/shared/ui/play-overlay'

function Metric({ title, value }: { title: string; value: string }) {
	return (
		<div className='flex flex-col gap-[4rem]'>
			<dt className='text-[12rem] font-bold text-white-60'>{title}</dt>
			<dd className='font-heading text-[20rem] leading-[28rem] text-white'>{value}</dd>
		</div>
	)
}

export function LatestVideo({ dashboard }: { dashboard: IDashboard }) {
	const t = useTranslations()
	const format = useFormat()
	const { latestVideo, videos, totalVideos } = dashboard

	if (!latestVideo) return <p className='text-[14rem] text-white-60'>{t('studio.noVideos')}</p>

	return (
		<>
			<div className='flex flex-col gap-[12rem] md:flex-row md:gap-[24rem]'>
				<Link
					href={PAGE.VIDEO(latestVideo.publicId)}
					className='group relative aspect-video w-full shrink-0 overflow-hidden rounded-[16rem] md:aspect-auto md:h-[297rem] md:w-[528rem] md:rounded-[24rem]'
				>
					<Image
						src={latestVideo.thumbnailUrl}
						alt={latestVideo.title}
						fill
						sizes='(max-width: 767px) 100vw, 528px'
						className='object-cover transition-transform duration-500 group-hover:scale-105'
					/>
					<PlayOverlay />
				</Link>

				<div className='flex min-w-0 flex-1 flex-col gap-[16rem] rounded-[16rem] border border-white-15 bg-surface p-[17rem] backdrop-blur-[10rem] md:rounded-[32rem]'>
					<div className='flex flex-col gap-[2rem]'>
						<h3 className='font-heading text-[18rem] font-bold text-white'>
							{t('dashboard.allVideos')}
						</h3>
						<span className='text-[12rem] font-bold text-white-60'>
							{format.count('videos', totalVideos)}
						</span>
					</div>
					<span className='divider' />
					<div className='flex flex-wrap justify-center gap-[12rem]'>
						{videos.map((video, index) => (
							<Link
								key={video.id}
								href={PAGE.VIDEO(video.publicId)}
								className={cn(
									'flex flex-col items-center gap-[8rem]',
									index === 0 ? 'w-full' : 'w-[calc(50%-6rem)]'
								)}
							>
								<div className='relative size-[64rem] overflow-hidden rounded-[16rem]'>
									<Image
										src={video.thumbnailUrl}
										alt=''
										fill
										sizes='64px'
										className='object-cover'
									/>
								</div>
								<div className='flex flex-col items-center gap-[4rem] text-center'>
									<span className='line-clamp-1 w-full text-[14rem] font-bold text-white'>
										{video.title}
									</span>
									<span className='text-[12rem] leading-[16rem] font-bold text-white-60'>
										{t('dashboard.uploadedOn', { date: format.fullDate(video.createdAt) })}
									</span>
								</div>
							</Link>
						))}
					</div>
				</div>
			</div>

			<span className='divider' />

			<div className='flex flex-col gap-[12rem] md:flex-row md:items-end md:justify-between'>
				<div className='flex flex-col gap-[4rem]'>
					<span className='font-heading text-[18rem] font-bold text-white'>
						{latestVideo.title}
					</span>
					<span className='text-[14rem] font-bold text-white-60'>
						{format.fullDate(latestVideo.createdAt)}
					</span>
				</div>
				<dl className='flex justify-between gap-[24rem] md:justify-start md:gap-[36rem]'>
					<Metric
						title={t('dashboard.views')}
						value={format.number(latestVideo.viewsCount)}
					/>
					<Metric
						title={t('filters.duration')}
						value={transformDuration(latestVideo.duration)}
					/>
					<Metric
						title={t('dashboard.likes')}
						value={format.number(latestVideo._count.likes)}
					/>
					<Metric
						title={t('comments.title')}
						value={format.number(latestVideo._count.comments)}
					/>
				</dl>
			</div>
		</>
	)
}
