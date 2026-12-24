'use client'

import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import { PAGE } from '@/shared/config/public-page'
import { Logo } from '@/shared/ui/logo'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { BurgerButton } from './burger-button'
import { HeaderLinks } from './header-links'
import { SearchField } from './search-field'

const DynamicHeaderProfile = dynamic(
	() => import('./profile/header-profile').then(mod => mod.HeaderProfile),
	{
		ssr: false,
		loading: () => <SkeletonLoader className='mb-0 size-[28rem] rounded-full md:size-[32rem]' />
	}
)

interface Props {
	isSidebarExpanded: boolean
	toggleSidebar: () => void
	isMobileMenuOpen: boolean
	openMobileMenu: () => void
}

export function Header({
	isSidebarExpanded,
	toggleSidebar,
	isMobileMenuOpen,
	openMobileMenu
}: Props) {
	const t = useTranslations()
	return (
		<header className='flex items-center justify-between gap-[8rem] p-[8rem] pl-[max(8rem,env(safe-area-inset-left))] pr-[max(8rem,env(safe-area-inset-right))] pt-[calc(8rem+env(safe-area-inset-top))] md:gap-[24rem] md:px-[16rem] md:py-[16rem] md:pt-[calc(16rem+env(safe-area-inset-top))]'>
			<div className='flex shrink-0 items-center gap-[12rem] md:gap-[24rem]'>
				<BurgerButton
					isSidebarExpanded={isSidebarExpanded}
					toggleSidebar={toggleSidebar}
					isMobileMenuOpen={isMobileMenuOpen}
					openMobileMenu={openMobileMenu}
				/>
				<Link
					href={PAGE.HOME}
					aria-label={t('nav.home')}
				>
					<Logo className='h-[32rem] w-auto md:h-[40rem]' />
				</Link>
			</div>

			<SearchField />

			<div className='flex h-[36rem] shrink-0 items-center justify-center gap-[10rem] rounded-[40rem] border border-white-15 bg-surface pl-[10rem] pr-[6rem] backdrop-blur-md md:h-[44rem] md:gap-[8rem] md:px-[6rem]'>
				<HeaderLinks />
				<DynamicHeaderProfile />
			</div>
		</header>
	)
}
