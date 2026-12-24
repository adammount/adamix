import type { MetadataRoute } from 'next'

import { categoryService } from '@/entities/category'
import { type IVideo, videoService } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { SITE_URL } from '@/shared/config/site'

export const revalidate = 3600

const PAGE_LIMIT = 100
const MAX_PAGES = 100

async function getAllVideos() {
	const videos: IVideo[] = []

	for (let page = 1; page <= MAX_PAGES; page++) {
		const response = await videoService.getAll({ page, limit: PAGE_LIMIT })
		videos.push(...response.videos)
		if (page >= response.totalPages) break
	}

	return videos
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const staticRoutes: MetadataRoute.Sitemap = [
		{ url: SITE_URL, changeFrequency: 'daily', priority: 1 },
		{ url: `${SITE_URL}${PAGE.TRENDING}`, changeFrequency: 'daily', priority: 0.8 }
	]

	try {
		const [videos, categories] = await Promise.all([getAllVideos(), categoryService.getAll()])

		const videoRoutes: MetadataRoute.Sitemap = videos.map(video => ({
			url: `${SITE_URL}${PAGE.VIDEO(video.publicId)}`,
			lastModified: video.updatedAt,
			changeFrequency: 'weekly',
			priority: 0.7
		}))

		const categoryRoutes: MetadataRoute.Sitemap = categories.map(category => ({
			url: `${SITE_URL}${PAGE.CATEGORY(category.slug)}`,
			changeFrequency: 'weekly',
			priority: 0.6
		}))

		return [...staticRoutes, ...categoryRoutes, ...videoRoutes]
	} catch {
		return staticRoutes
	}
}
