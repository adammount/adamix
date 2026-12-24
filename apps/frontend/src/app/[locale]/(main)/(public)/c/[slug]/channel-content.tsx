'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import type { IChannelDetail } from '@/entities/channel'

import { EmptyState } from '@/shared/ui/empty-state'

import { ChannelAbout } from './channel-about'
import { ChannelHeader } from './channel-header'
import { ChannelHome } from './channel-home'
import { ChannelPlaylistsTab } from './channel-playlists-tab'
import { type ChannelTab, ChannelTabs } from './channel-tabs'
import { ChannelVideosTab } from './channel-videos-tab'

export function ChannelContent({ channel }: { channel: IChannelDetail }) {
	const t = useTranslations()
	const [tab, setTab] = useState<ChannelTab>('home')

	if (channel.isHidden) {
		return (
			<section className='flex flex-col gap-[16rem]'>
				<ChannelHeader channel={channel} />
				<EmptyState title={t('channel.isPrivate')} />
			</section>
		)
	}

	return (
		<section className='flex flex-col gap-[16rem]'>
			<ChannelHeader channel={channel} />
			<ChannelTabs
				active={tab}
				onChange={setTab}
			/>
			<span className='divider' />

			<div
				key={tab}
				className='animate-fade-in'
			>
				{tab === 'home' && <ChannelHome videos={channel.videos} />}
				{tab === 'videos' && <ChannelVideosTab channelId={channel.id} />}
				{tab === 'playlists' && <ChannelPlaylistsTab playlists={channel.playlists} />}
				{tab === 'about' && <ChannelAbout channel={channel} />}
			</div>
		</section>
	)
}
