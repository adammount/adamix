'use client'

import { useTranslations } from 'next-intl'

import { Tabs } from '@/shared/ui/tabs'

export type ChannelTab = 'home' | 'videos' | 'playlists' | 'about'

const TABS = [
	{ id: 'home', label: 'nav.home' },
	{ id: 'videos', label: 'channel.videosTab' },
	{ id: 'playlists', label: 'nav.playlists' },
	{ id: 'about', label: 'channel.about' }
] as const

interface Props {
	active: ChannelTab
	onChange: (tab: ChannelTab) => void
}

export function ChannelTabs({ active, onChange }: Props) {
	const t = useTranslations()
	return (
		<Tabs
			label={t('channel.sections')}
			tabs={TABS.map(({ id, label }) => ({ id, label: t(label) }))}
			active={active}
			onChange={onChange}
		/>
	)
}
