'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef } from 'react'

import type { IVideo } from '@/entities/video'

import { TrendingCard } from './trending-card'

const PRIORITY_CARDS = 3

export function TrendingSection({ videos }: { videos: IVideo[] }) {
	const t = useTranslations()
	const scrollRef = useRef<HTMLDivElement>(null)

	const scroll = (direction: 'left' | 'right') => {
		const node = scrollRef.current
		if (!node) return
		const amount = node.clientWidth * 0.8
		node.scrollBy({
			left: direction === 'left' ? -amount : amount,
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
		})
	}

	if (!videos.length) return null

	return (
		<section className='glass flex flex-col gap-[16rem] rounded-[24rem] py-[17rem] backdrop-blur-[16rem] md:gap-[20rem] md:rounded-[40rem] md:py-[25rem]'>
			<div className='flex items-center justify-between px-[13rem] md:px-[25rem]'>
				<h2 className='font-heading text-[18rem] text-white/80'>{t('nav.trending')}</h2>
				<div className='flex items-center gap-[16rem]'>
					<button
						type='button'
						onClick={() => scroll('left')}
						aria-label={t('catalog.scrollLeft')}
						className='flex size-[20rem] items-center justify-center text-white-60 transition-fast hover-desktop:text-white'
					>
						<ChevronLeft
							className='size-[20rem]'
							aria-hidden='true'
						/>
					</button>
					<button
						type='button'
						onClick={() => scroll('right')}
						aria-label={t('catalog.scrollRight')}
						className='flex size-[20rem] items-center justify-center text-white transition-fast hover-desktop:text-accent'
					>
						<ChevronRight
							className='size-[20rem]'
							aria-hidden='true'
						/>
					</button>
				</div>
			</div>

			<div
				ref={scrollRef}
				className='grid snap-x snap-mandatory grid-flow-col auto-cols-[324rem] gap-[16rem] overflow-x-auto px-[13rem] scroll-px-[13rem] [mask-image:linear-gradient(to_right,#000_calc(100%-13rem),transparent)] [scrollbar-width:none] md:px-[25rem] md:scroll-px-[25rem] md:[mask-image:linear-gradient(to_right,#000_calc(100%-25rem),transparent)] [&::-webkit-scrollbar]:hidden'
			>
				{videos.map((video, index) => (
					<TrendingCard
						key={video.id}
						video={video}
						isPriority={index < PRIORITY_CARDS}
					/>
				))}
			</div>
		</section>
	)
}
