'use client'

import { WifiOff } from 'lucide-react'
import { useTranslations } from 'next-intl'

export function OfflineContent() {
	const t = useTranslations()
	return (
		<div className='flex min-h-[60vh] w-full flex-col items-center justify-center gap-[16rem] text-center'>
			<div className='flex size-[64rem] items-center justify-center rounded-full border border-white-15 bg-surface backdrop-blur-[8rem] md:size-[80rem]'>
				<WifiOff
					className='size-[28rem] text-white-60 md:size-[36rem]'
					aria-hidden='true'
				/>
			</div>
			<div className='flex flex-col gap-[6rem]'>
				<h1 className='font-heading text-[20rem] text-white md:text-[24rem]'>
					{t('errors.offline')}
				</h1>
				<p className='max-w-[320rem] text-[13rem] text-white-60 md:text-[14rem]'>
					{t('errors.offlineText')}
				</p>
			</div>
			<button
				type='button'
				onClick={() => location.reload()}
				className='glass-pill h-[44rem] px-[24rem] text-[14rem] font-semibold'
			>
				{t('errors.retry')}
			</button>
		</div>
	)
}
