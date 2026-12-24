import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { videoService } from '@/entities/video'

import { nullIfNotFound } from '@/shared/api/axios'
import { PAGE } from '@/shared/config/public-page'
import { SITE_URL } from '@/shared/config/site'
import { serializeJsonLd } from '@/shared/lib/serialize-json-ld'
import { stripHtml } from '@/shared/lib/strip-html'
import type { TPagePublicIdProp } from '@/shared/types/page.types'

import { SingleVideo } from './single-video'

export const revalidate = 100

const getVideo = cache((publicId: string) =>
	videoService.byPublicId(publicId).catch(nullIfNotFound)
)

export async function generateMetadata({ params }: TPagePublicIdProp): Promise<Metadata> {
	const { publicId } = await params
	const video = await getVideo(publicId)

	if (!video) return {}

	return {
		title: video.title,
		description: stripHtml(video.description).slice(0, 150),
		openGraph: {
			type: 'video.other',
			images: [video.thumbnailUrl]
		}
	}
}

export default async function VideoPage({ params }: TPagePublicIdProp) {
	const { publicId } = await params
	const video = await getVideo(publicId)

	if (!video) notFound()

	const videoUrl = `${SITE_URL}${PAGE.VIDEO(video.publicId)}`

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'VideoObject',
		name: video.title,
		description: stripHtml(video.description).slice(0, 300),
		thumbnailUrl: video.thumbnailUrl,
		uploadDate: video.createdAt,
		contentUrl: videoUrl,
		embedUrl: videoUrl,
		interactionStatistic: {
			'@type': 'InteractionCounter',
			interactionType: 'https://schema.org/WatchAction',
			userInteractionCount: video.viewsCount
		}
	}

	return (
		<>
			<script
				type='application/ld+json'
				dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
			/>
			<SingleVideo video={video} />
		</>
	)
}
