import { ConfigService } from '@nestjs/config'
import { describe, expect, it } from 'vitest'
import { S3StorageProvider } from './s3-storage.provider'

const S3_ENV = {
	S3_ENDPOINT: 'https://s3.example.com/',
	S3_BUCKET: 'bucket',
	S3_ACCESS_KEY: 'access',
	S3_SECRET_KEY: 'secret'
}

describe('S3StorageProvider settings', () => {
	it('refuses to start without a secret key', () => {
		const config = new ConfigService({ ...S3_ENV, S3_SECRET_KEY: '' })

		expect(() => new S3StorageProvider(config)).toThrow('S3_SECRET_KEY')
	})
})

describe('S3StorageProvider links', () => {
	const storage = new S3StorageProvider(new ConfigService(S3_ENV))

	it('puts files into the project folder', () => {
		expect(storage.getPublicUrl('avatars/a.png')).toBe(
			'https://s3.example.com/bucket/adamix/avatars/a.png'
		)
	})

	it('signs download links with a file name', async () => {
		const url = new URL(
			await storage.getSignedUrl('videos/360p/a.mp4', 'Мой.mp4')
		)

		expect(url.pathname).toBe('/bucket/adamix/videos/360p/a.mp4')
		expect(url.searchParams.get('response-content-disposition')).toContain(
			encodeURIComponent('Мой.mp4')
		)
		expect(url.searchParams.has('X-Amz-Signature')).toBe(true)
	})
})
