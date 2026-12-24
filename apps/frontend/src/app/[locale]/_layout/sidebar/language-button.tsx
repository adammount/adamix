import { Languages } from 'lucide-react'

import { useSwitchLanguage } from '@/features/switch-language'

import { SidebarItem } from './sidebar-item'

export function LanguageButton() {
	const { nextLocale, nextLanguage, switchLanguage } = useSwitchLanguage()

	return (
		<SidebarItem
			icon={Languages}
			label={nextLanguage}
			onClick={() => switchLanguage(nextLocale)}
		/>
	)
}
