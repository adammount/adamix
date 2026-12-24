'use client'

import { CircleAlert, Languages, LogOut, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useEffectEvent, useRef, useState } from 'react'

import { useSwitchLanguage } from '@/features/switch-language'

import { useAuth } from '@/entities/session'

import { useDialog } from '@/shared/lib/use-dialog'
import { Presence, useIsClosing } from '@/shared/ui/presence'

import { FeedbackModal } from '../feedback-modal'
import { BOTTOM_MENU, MAIN_MENU } from '../menu.data'
import { useLogout } from '../use-logout'
import { useMenuItems } from '../use-menu-items'

import { MobileMenuItem } from './mobile-menu-item'

const DESKTOP_QUERY = '(min-width: 768px)'
const MENU = [...MAIN_MENU, ...BOTTOM_MENU]

export function MobileMenu({ onClose }: { onClose: () => void }) {
	const t = useTranslations()
	const dialogRef = useRef<HTMLDivElement>(null)
	const isClosing = useIsClosing()
	const { isLoggedIn } = useAuth()
	const { logout, isPending: isLoggingOut } = useLogout(onClose)
	const items = useMenuItems(MENU)
	const [isFeedbackOpen, setIsFeedbackOpen] = useState(false)

	const { nextLocale, nextLanguage, switchLanguage } = useSwitchLanguage()

	useDialog(dialogRef, onClose)

	const handleBreakpointChange = useEffectEvent((event: MediaQueryListEvent) => {
		if (event.matches) onClose()
	})

	useEffect(() => {
		const mediaQuery = window.matchMedia(DESKTOP_QUERY)
		const listener = (event: MediaQueryListEvent) => handleBreakpointChange(event)

		mediaQuery.addEventListener('change', listener)
		return () => mediaQuery.removeEventListener('change', listener)
	}, [])

	return (
		<>
			<div
				ref={dialogRef}
				role='dialog'
				aria-modal='true'
				aria-label={t('layout.menu')}
				tabIndex={-1}
				data-closing={isClosing}
				className='overlay fixed inset-0 z-50 overflow-y-auto bg-bg px-[8rem] pb-[32rem] pt-[calc(52rem+env(safe-area-inset-top))] outline-none md:hidden'
			>
				<button
					type='button'
					onClick={onClose}
					title={t('layout.closeMenu')}
					aria-label={t('layout.closeMenu')}
					className='transition-fast absolute right-[16rem] top-[calc(12rem+env(safe-area-inset-top))] text-white-60 hover-desktop:text-white'
				>
					<X
						className='size-[24rem]'
						aria-hidden='true'
					/>
				</button>

				<nav
					aria-label={t('layout.mobileMenu')}
					className='flex flex-col gap-[12rem]'
				>
					{items.map(({ label, link, icon, isActive }) => (
						<MobileMenuItem
							key={label}
							href={link}
							icon={icon}
							label={t(label)}
							isActive={isActive}
							onClick={onClose}
						/>
					))}

					<MobileMenuItem
						icon={Languages}
						label={nextLanguage}
						onClick={() => switchLanguage(nextLocale)}
					/>

					<MobileMenuItem
						icon={CircleAlert}
						label={t('layout.feedback')}
						onClick={() => setIsFeedbackOpen(true)}
					/>

					{isLoggedIn && (
						<MobileMenuItem
							icon={LogOut}
							label={isLoggingOut ? t('common.wait') : t('layout.logout')}
							onClick={logout}
						/>
					)}
				</nav>
			</div>

			<Presence>{isFeedbackOpen && <FeedbackModal onClose={onClose} />}</Presence>
		</>
	)
}
