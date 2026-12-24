'use client'

import { Download, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { useEffect, useState } from 'react'

import { SITE_NAME } from '@/shared/config/site'

interface BeforeInstallPromptEvent extends Event {
	prompt: () => Promise<void>
	userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'pwa-install-dismissed'

export function InstallPrompt() {
	const t = useTranslations()
	const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)

	useEffect(() => {
		if (localStorage.getItem(DISMISS_KEY)) return

		const handleBeforeInstall = (event: Event) => {
			event.preventDefault()
			setDeferredPrompt(event as BeforeInstallPromptEvent)
		}

		const handleInstalled = () => setDeferredPrompt(null)

		window.addEventListener('beforeinstallprompt', handleBeforeInstall)
		window.addEventListener('appinstalled', handleInstalled)

		return () => {
			window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
			window.removeEventListener('appinstalled', handleInstalled)
		}
	}, [])

	if (!deferredPrompt) return null

	const handleInstall = async () => {
		await deferredPrompt.prompt()
		await deferredPrompt.userChoice
		setDeferredPrompt(null)
	}

	const handleDismiss = () => {
		localStorage.setItem(DISMISS_KEY, '1')
		setDeferredPrompt(null)
	}

	return (
		<div className='animate-fade-in fixed inset-x-[12rem] bottom-[12rem] z-50 flex items-center gap-[12rem] rounded-[20rem] border border-white-15 bg-bg/95 p-[12rem] backdrop-blur-[16rem] md:inset-x-auto md:bottom-[24rem] md:right-[24rem] md:max-w-[360rem] md:rounded-[24rem] md:p-[16rem]'>
			<div className='size-[40rem] shrink-0 overflow-hidden rounded-[12rem] md:size-[48rem]'>
				<Image
					src='/images/icon-192.png'
					alt=''
					width={48}
					height={48}
					className='size-full object-cover'
				/>
			</div>

			<div className='flex min-w-0 flex-1 flex-col'>
				<span className='font-heading text-[14rem] text-white md:text-[16rem]'>
					{t('layout.installApp', { name: SITE_NAME })}
				</span>
				<span className='truncate text-[12rem] leading-[16rem] text-white-60'>
					{t('layout.installText')}
				</span>
			</div>

			<button
				type='button'
				onClick={handleInstall}
				className='glass-pill h-[36rem] shrink-0 gap-[6rem] px-[14rem] text-[12rem] font-semibold md:text-[14rem]'
			>
				<Download
					className='size-[14rem] md:size-[16rem]'
					aria-hidden='true'
				/>
				{t('layout.install')}
			</button>

			<button
				type='button'
				onClick={handleDismiss}
				aria-label={t('layout.dismiss')}
				className='shrink-0 p-[4rem] text-white-60 hover-desktop:text-white'
			>
				<X
					className='size-[18rem]'
					aria-hidden='true'
				/>
			</button>
		</div>
	)
}
