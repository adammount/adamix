import { usePathname } from 'next/navigation'

import { useProfile } from '@/entities/user'

import { PAGE } from '@/shared/config/public-page'

import type { IMenuItem } from './menu.data'

export function useMenuItems(menu: IMenuItem[]) {
	const pathname = usePathname()
	const { profile } = useProfile()

	return menu.flatMap(item => {
		if (item.link === PAGE.ADMIN) {
			if (profile?.role !== 'ADMIN') return []
			return { ...item, isActive: pathname.startsWith(PAGE.ADMIN) }
		}
		if (item.link !== PAGE.MY_CHANNEL) return { ...item, isActive: item.link === pathname }
		if (!profile?.channel) return []

		const link = PAGE.CHANNEL(profile.channel.slug)
		return { ...item, link, isActive: link === pathname }
	})
}
