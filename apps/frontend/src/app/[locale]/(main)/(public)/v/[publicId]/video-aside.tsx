'use client'

import { useTranslations } from 'next-intl'
import Image from 'next/image'
import Link from 'next/link'

import { useUserSettings } from '@/entities/user'
import type { ISingleVideo } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { stripHtml } from '@/shared/lib/strip-html'
import { transformDuration } from '@/shared/lib/transform-duration'
import { DurationBadge } from '@/shared/ui/duration-badge'
import { Switch } from '@/shared/ui/switch'

export function VideoAside({ video }: { video: ISingleVideo }) {
	const t = useTranslations()
	const format = useFormat()
	const { settings, update } = useUserSettings()

	if (!video.similarVideos.length) return null

	return (
		<aside
			aria-label={t('video.similar')}
			className='mx-[8rem] flex shrink-0 flex-col self-stretch overflow-hidden rounded-[24rem] border border-white-15 bg-white-15 backdrop-blur-[16rem] md:mx-0 md:w-[360rem] md:self-auto md:rounded-[40rem]'
		>
			<div className='flex items-center justify-between px-[12rem] pb-[12rem] pt-[16rem] md:p-[16rem]'>
				<span className='font-heading text-[18rem] text-white'>{t('video.autoplay')}</span>
				<Switch
					label={t('video.autoplay')}
					checked={settings?.autoplay ?? false}
					onChange={value => update({ autoplay: value })}
				/>
			</div>

			<span className='mx-[16rem] h-[1rem] rounded-full bg-white-15' />

			<div className='flex flex-col gap-[12rem] px-[12rem] pb-[32rem] pt-[16rem] md:gap-[16rem] md:p-[16rem]'>
				{video.similarVideos.map(item => (
					<Link
						key={item.id}
						href={PAGE.VIDEO(item.publicId)}
						className='group flex items-start gap-[8rem]'
					>
						<div className='relative h-[90rem] w-[160rem] shrink-0 overflow-hidden rounded-[12rem]'>
							<Image
								src={item.thumbnailUrl}
								alt=''
								fill
								sizes='160px'
								className='object-cover transition-transform duration-500 group-hover:scale-105'
							/>
							<DurationBadge className='bottom-[12rem] right-[12rem]'>
								{transformDuration(item.duration)}
							</DurationBadge>
						</div>
						<div className='flex min-w-0 flex-1 flex-col gap-[2rem]'>
							<h3 className='line-clamp-2 font-heading text-[14rem] font-semibold text-white'>
								{item.title}
							</h3>
							<p className='line-clamp-2 text-[12rem] leading-[16rem] text-white-60'>
								{stripHtml(item.description)}
							</p>
							<p className='text-[12rem] leading-[16rem] text-white-60'>
								{format.count('views', item.viewsCount)}
							</p>
						</div>
					</Link>
				))}
			</div>
		</aside>
	)
}
