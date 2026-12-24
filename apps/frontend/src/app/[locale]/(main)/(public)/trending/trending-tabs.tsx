'use client'

import { Clapperboard, Gamepad2, type LucideIcon, Music, Newspaper, TrendingUp } from 'lucide-react'
import { useTranslations } from 'next-intl'

import type { ICategory } from '@/entities/category'

import { type TabItem, Tabs } from '@/shared/ui/tabs'

const ALL_TAB = 'all'

const TAB_ICONS: Record<string, LucideIcon> = {
	music: Music,
	gaming: Gamepad2,
	news: Newspaper,
	movies: Clapperboard
}

interface Props {
	categories: ICategory[]
	active: string | null
	onChange: (slug: string | null) => void
}

export function TrendingTabs({ categories, active, onChange }: Props) {
	const t = useTranslations()
	const items: TabItem<string>[] = [
		{ id: ALL_TAB, label: t('catalog.all'), icon: TrendingUp },
		...categories.map(({ slug, name }) => ({
			id: slug,
			label: name,
			icon: TAB_ICONS[slug]
		}))
	]

	return (
		<Tabs
			label={t('catalog.trendingCategories')}
			tabs={items}
			active={active ?? ALL_TAB}
			onChange={id => onChange(id === ALL_TAB ? null : id)}
		/>
	)
}
