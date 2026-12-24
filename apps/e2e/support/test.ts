import { type APIRequestContext, test as base, expect } from '@playwright/test'

import { API_URL, type Role, getStatePath } from './config'

interface IVideo {
	id: string
	publicId: string
	title: string
}

interface IFixtures {
	pageErrors: void
	demoVideo: IVideo
}

const UNTOUCHED_CHANNEL = 'novasessions'

export const test = base.extend<IFixtures>({
	pageErrors: [
		async ({ page }, use) => {
			const errors: string[] = []
			page.on('pageerror', err => errors.push(err.message))

			await use()

			expect(errors).toEqual([])
		},
		{ auto: true }
	],
	demoVideo: async ({ request }, use) => {
		const channel = await request.get(`${API_URL}/channels/by-slug/${UNTOUCHED_CHANNEL}`)
		const { videos } = (await channel.json()) as { videos: IVideo[] }
		await use(videos[0])
	}
})

export { expect }

export const asRole = (role: Role) => ({ storageState: getStatePath(role) })

export async function createVideo(request: APIRequestContext, title: string) {
	const res = await request.post(`${API_URL}/studio/videos`, {
		data: {
			title,
			description: 'Created by an e2e test',
			thumbnailUrl: '/images/screen-desk.png',
			videoFileName: 'placeholder.mp4',
			maxResolution: '720p',
			duration: 10,
			isPublic: true,
			tags: [],
			categories: []
		}
	})
	expect(res.ok(), await res.text()).toBe(true)
}
