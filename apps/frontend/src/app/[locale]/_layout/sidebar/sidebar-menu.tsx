'use client'

import { useTranslations } from 'next-intl'

import type { IMenuItem } from '../menu.data'
import { useMenuItems } from '../use-menu-items'

import { SidebarItem } from './sidebar-item'

interface Props {
	label: string
	menu: IMenuItem[]
}

export function SidebarMenu({ label: menuLabel, menu }: Props) {
	const t = useTranslations()
	const items = useMenuItems(menu)

	return (
		<nav aria-label={menuLabel}>
			<ul className='flex flex-col gap-[6rem]'>
				{items.map(({ label, link, icon, isActive, hasDivider }) => (
					<li key={label}>
						<SidebarItem
							href={link}
							icon={icon}
							label={t(label)}
							isActive={isActive}
						/>
						{hasDivider && (
							<span className='block px-[8rem] py-[12rem]'>
								<span className='divider' />
							</span>
						)}
					</li>
				))}
			</ul>
		</nav>
	)
}
