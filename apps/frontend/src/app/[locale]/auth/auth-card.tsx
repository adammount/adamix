import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { PAGE } from '@/shared/config/public-page'
import { BackgroundBlobs } from '@/shared/ui/background-blobs'
import { Logo } from '@/shared/ui/logo'

interface Props {
	title: string
	children: ReactNode
}

export const SUBMIT_CLASS = 'primary-action mt-[8rem]'

export function AuthCard({ title, children }: Props) {
	const t = useTranslations()
	return (
		<main className='relative flex min-h-screen items-center justify-center overflow-hidden px-[16rem]'>
			<BackgroundBlobs />

			<div className='animate-page-in relative flex w-[400rem] max-w-full flex-col gap-[24rem] rounded-[40rem] border border-white-15 bg-surface p-[32rem] backdrop-blur-[16rem]'>
				<Link
					href={PAGE.HOME}
					title={t('common.close')}
					aria-label={t('common.close')}
					className='transition-fast absolute right-[24rem] top-[24rem] text-white-60 hover-desktop:text-white'
				>
					<X
						className='size-[20rem]'
						aria-hidden='true'
					/>
				</Link>

				<div className='flex flex-col items-center gap-[12rem]'>
					<Logo
						className='h-[48rem] w-auto'
						aria-hidden='true'
					/>
					<h1 className='text-center font-heading text-[24rem] text-white'>{title}</h1>
				</div>

				{children}
			</div>
		</main>
	)
}
