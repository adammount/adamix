'use client'

import { LogOut } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useAuth } from '@/entities/session'

import { useLogout } from '../use-logout'

import { SidebarItem } from './sidebar-item'

export function Logout() {
	const t = useTranslations()
	const { isLoggedIn } = useAuth()
	const { logout, isPending } = useLogout()

	if (!isLoggedIn) return null

	return (
		<SidebarItem
			icon={LogOut}
			label={isPending ? t('common.wait') : t('layout.logout')}
			onClick={logout}
		/>
	)
}
