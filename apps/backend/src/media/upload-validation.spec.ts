import { describe, expect, it } from 'vitest'
import { matchesSignature } from './file-signature.util'
import { getUploadError } from './upload.options'

const PNG = Buffer.from('89504e470d0a1a0a00000000', 'hex')
const MP4 = Buffer.from('00000020667479706d703432', 'hex')

describe('getUploadError', () => {
	it.each([
		['videos', 'video/mp4', null],
		['avatars', 'image/png', null],
		['avatars', 'video/mp4', 'Unsupported file type'],
		['avatars', 'image/svg+xml', 'Unsupported file type'],
		['videos', 'image/png', 'Unsupported file type'],
		['../etc', 'image/png', 'Invalid folder name'],
		[['avatars'], 'image/png', 'Invalid folder name']
	])('checks folder %s with %s', (folder, mimetype, error) => {
		expect(getUploadError(folder, mimetype)).toBe(error)
	})
})

describe('matchesSignature', () => {
	it.each([
		[PNG, 'image/png', true],
		[MP4, 'video/mp4', true],
		[PNG, 'image/jpeg', false],
		[Buffer.from('<html></html>'), 'image/png', false],
		[PNG.subarray(0, 4), 'image/png', false],
		[PNG, 'text/html', false]
	])(
		'compares content with the declared type',
		(header, mimetype, expected) => {
			expect(matchesSignature(header, mimetype)).toBe(expected)
		}
	)
})
