import { useTranslations } from 'next-intl'

import { BOTTOM_MENU, MAIN_MENU } from '../menu.data'

import { FeedbackButton } from './feedback-button'
import { LanguageButton } from './language-button'
import { Logout } from './logout'
import { SidebarMenu } from './sidebar-menu'

export function Sidebar() {
	const t = useTranslations()
	return (
		<aside
			aria-label={t('layout.mainSidebar')}
			className='sticky top-[16rem] hidden h-[calc(100dvh-92rem)] flex-col justify-between self-start overflow-y-auto whitespace-nowrap rounded-[40rem] border border-white-15 bg-surface p-[16rem] backdrop-blur-[16rem] [scrollbar-width:none] md:flex [&::-webkit-scrollbar]:hidden'
		>
			<SidebarMenu
				label={t('layout.mainMenu')}
				menu={MAIN_MENU}
			/>

			<div className='flex flex-col gap-[4rem]'>
				<span className='block px-[12rem] py-[12rem]'>
					<span className='divider' />
				</span>
				<SidebarMenu
					label={t('layout.settingsMenu')}
					menu={BOTTOM_MENU}
				/>
				<LanguageButton />
				<FeedbackButton />
				<Logout />
			</div>
		</aside>
	)
}
