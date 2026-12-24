import { describe, expect, it } from 'vitest'
import {
	getStoredImageKey,
	getServedVideoName,
	isServedImageKey,
	isStoredKey,
	isStoredVideoName
} from './stored-file.util'

const ID = '3f0e2b1c-9a4d-4e6f-8b7a-1c2d3e4f5a6b'

describe('getStoredImageKey', () => {
	it('returns the path of an uploaded image', () => {
		expect(getStoredImageKey(`/uploads/avatars/${ID}.webp`)).toBe(
			`avatars/${ID}.webp`
		)
	})

	it.each([
		'https://picsum.photos/200',
		'/uploads/avatars/demo.jpg',
		`/uploads/avatars/../${ID}.jpg`,
		`/uploads/videos/${ID}.jpg`
	])('ignores %s', url => {
		expect(getStoredImageKey(url)).toBeNull()
	})
})

describe('isStoredVideoName', () => {
	it('accepts only generated names', () => {
		expect(isStoredVideoName(`${ID}.mp4`)).toBe(true)
		expect(isStoredVideoName('demo.mp4')).toBe(false)
		expect(isStoredVideoName(`../${ID}.mp4`)).toBe(false)
	})
})

describe('isStoredKey', () => {
	it('accepts only keys that uploads can create', () => {
		expect(isStoredKey(`videos/720p/${ID}.mp4`)).toBe(true)
		expect(isStoredKey(`thumbnails/${ID}.png`)).toBe(true)
		expect(isStoredKey(`videos/999p/${ID}.mp4`)).toBe(false)
		expect(isStoredKey(`../save-food/${ID}.png`)).toBe(false)
	})
})

describe('served files', () => {
	it('allows demo and older files, but never leaves the media folders', () => {
		expect(getServedVideoName('videos/360p/placeholder.mp4')).toBe(
			'placeholder.mp4'
		)
		expect(getServedVideoName('videos/4K/1a2b3c4dabcd.mp4')).toBe(
			'1a2b3c4dabcd.mp4'
		)
		expect(getServedVideoName(`originals/${ID}.mp4`)).toBe(null)
		expect(isServedImageKey('avatars/old-name_1.jpg')).toBe(true)
		expect(isServedImageKey('../save-food/x.png')).toBe(false)
		expect(isServedImageKey('avatars/../x.png')).toBe(false)
		expect(isServedImageKey('avatars/..')).toBe(false)
	})
})
