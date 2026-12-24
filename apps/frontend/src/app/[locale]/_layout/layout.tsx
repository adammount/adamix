'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'
import { type PropsWithChildren, useState } from 'react'

import { usePathname } from '@/shared/i18n/navigation'
import { BackgroundBlobs } from '@/shared/ui/background-blobs'
import { Presence } from '@/shared/ui/presence'

import { Header } from './header/header'
import { MobileMenu } from './mobile-menu/mobile-menu'
import { Sidebar } from './sidebar/sidebar'
import { useSidebarState } from './use-sidebar-state'

import styles from './layout.module.scss'

const CONTENT_ID = 'content'

export function Layout({ children }: PropsWithChildren) {
	const t = useTranslations()
	const { isSidebarExpanded, toggleSidebar } = useSidebarState()
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

	const pathname = usePathname()
	const isVideoPage = pathname.startsWith('/v/')

	return (
		<div className='relative flex min-h-screen flex-col'>
			<a
				href={`#${CONTENT_ID}`}
				className='sr-only z-50 rounded-[16rem] bg-bg p-[12rem] text-[14rem] focus:not-sr-only focus:absolute focus:left-[8rem] focus:top-[8rem]'
			>
				{t('layout.skipToContent')}
			</a>
			<BackgroundBlobs />
			<Header
				isSidebarExpanded={isSidebarExpanded}
				toggleSidebar={toggleSidebar}
				isMobileMenuOpen={isMobileMenuOpen}
				openMobileMenu={() => setIsMobileMenuOpen(true)}
			/>
			<Presence>
				{isMobileMenuOpen && <MobileMenu onClose={() => setIsMobileMenuOpen(false)} />}
			</Presence>
			<div
				className={cn(
					'flex flex-1 gap-[16rem] overflow-x-clip pb-[16rem] pt-[12rem] md:px-[16rem] md:pt-0',
					isVideoPage ? 'px-0' : 'px-[8rem]',
					styles.sidebar,
					isSidebarExpanded ? styles.expanded : styles.collapsed
				)}
			>
				<Sidebar />
				<main
					id={CONTENT_ID}
					tabIndex={-1}
					className='relative min-w-0 flex-1 outline-none'
				>
					<div
						key={pathname}
						className='animate-page-in'
					>
						{children}
					</div>
				</main>
			</div>
		</div>
	)
}
