import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface Props {
	isSidebarExpanded: boolean
	toggleSidebar: () => void
	isMobileMenuOpen: boolean
	openMobileMenu: () => void
}

function Burger() {
	return (
		<span className='flex h-[32rem] w-[34rem] flex-col justify-center gap-[5rem] px-[4rem] md:h-[26rem] md:w-[30rem]'>
			<span className='h-[2rem] w-full rounded-full bg-accent' />
			<span className='h-[2rem] w-full rounded-full bg-accent' />
			<span className='h-[2rem] w-full rounded-full bg-accent' />
		</span>
	)
}

function Cross() {
	return (
		<span className='flex h-[32rem] w-[34rem] items-center justify-center md:h-[26rem] md:w-[30rem]'>
			<X
				className='size-[28rem] text-accent md:size-[26rem]'
				aria-hidden='true'
			/>
		</span>
	)
}

export function BurgerButton({
	isSidebarExpanded,
	toggleSidebar,
	isMobileMenuOpen,
	openMobileMenu
}: Props) {
	const t = useTranslations()
	return (
		<>
			<button
				type='button'
				onClick={toggleSidebar}
				title={t('layout.toggleSidebar')}
				aria-label={t('layout.toggleSidebar')}
				aria-expanded={isSidebarExpanded}
				className='transition-fast hidden md:block'
			>
				{isSidebarExpanded ? <Burger /> : <Cross />}
			</button>

			<button
				type='button'
				onClick={openMobileMenu}
				title={t('layout.openMenu')}
				aria-label={t('layout.openMenu')}
				aria-haspopup='dialog'
				aria-expanded={isMobileMenuOpen}
				className='transition-fast md:hidden'
			>
				<Burger />
			</button>
		</>
	)
}
