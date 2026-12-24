import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { channelService } from '@/entities/channel'

import { nullIfNotFound } from '@/shared/api/axios'
import { stripHtml } from '@/shared/lib/strip-html'
import type { TPageSlugProp } from '@/shared/types/page.types'

import { ChannelContent } from './channel-content'

export const revalidate = 100

const getChannel = cache((slug: string) => channelService.bySlug(slug).catch(nullIfNotFound))

export async function generateMetadata({ params }: TPageSlugProp): Promise<Metadata> {
	const { slug } = await params
	const channel = await getChannel(slug)

	if (!channel) return {}

	return {
		title: channel.user.name,
		description: stripHtml(channel.description ?? ''),
		openGraph: {
			type: 'profile',
			images: channel.bannerUrl ? [channel.bannerUrl] : undefined
		}
	}
}

export default async function Page({ params }: TPageSlugProp) {
	const { slug } = await params
	const channel = await getChannel(slug)

	if (!channel) notFound()

	return <ChannelContent channel={channel} />
}
