import {
	CirclePlay,
	Compass,
	Flame,
	FolderHeart,
	History,
	ListVideo,
	type LucideIcon,
	Settings,
	ShieldCheck,
	TvMinimalPlay
} from 'lucide-react'
import type { Messages } from 'next-intl'

import { PAGE } from '@/shared/config/public-page'

export interface IMenuItem {
	icon: LucideIcon
	label: `nav.${keyof Messages['nav']}`
	link: string
	hasDivider?: boolean
}

export const MAIN_MENU: IMenuItem[] = [
	{
		icon: Compass,
		label: 'nav.explore',
		link: PAGE.HOME
	},
	{
		icon: Flame,
		label: 'nav.trending',
		link: PAGE.TRENDING
	},
	{
		icon: CirclePlay,
		label: 'nav.subscriptions',
		link: PAGE.SUBSCRIPTIONS,
		hasDivider: true
	},
	{
		icon: TvMinimalPlay,
		label: 'nav.myChannel',
		link: PAGE.MY_CHANNEL
	},
	{
		icon: ListVideo,
		label: 'nav.playlists',
		link: PAGE.PLAYLISTS()
	},
	{
		icon: History,
		label: 'nav.history',
		link: PAGE.HISTORY
	},
	{
		icon: FolderHeart,
		label: 'nav.likedVideos',
		link: PAGE.LIKED_VIDEOS
	}
]

export const BOTTOM_MENU: IMenuItem[] = [
	{
		icon: ShieldCheck,
		label: 'nav.admin',
		link: PAGE.ADMIN
	},
	{
		icon: Settings,
		label: 'nav.settings',
		link: PAGE.SETTINGS
	}
]
