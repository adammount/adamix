import type { IStoredFile, StorageProvider } from '@/storage/storage.provider'
import { BadRequestException } from '@nestjs/common'
import {
	mkdtemp,
	pathExists,
	readdir,
	readFile,
	remove,
	writeFile
} from 'fs-extra'
import { tmpdir } from 'os'
import { join } from 'path'
import sharp from 'sharp'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ImageService } from './image.service'
import { MediaService } from './media.service'
import type { TranscoderService } from './transcoder.service'
import type { VideoProcessingService } from './video-processing.service'

const MP4 = Buffer.from('00000020667479706d703432', 'hex')

describe('MediaService', () => {
	const transcoder = { getMetadata: vi.fn(), convert: vi.fn() }
	const processing = { start: vi.fn() }
	const storage = { save: vi.fn() }
	let workDir: string
	let savedSize: number[] = []
	let service: MediaService

	const createFile = async (content: Buffer, mimetype: string) => {
		const path = join(workDir, 'input')
		await writeFile(path, content)
		return { path, mimetype, size: content.length } as Express.Multer.File
	}

	beforeEach(async () => {
		vi.resetAllMocks()
		workDir = await mkdtemp(join(tmpdir(), 'adamix-test-'))
		storage.save.mockImplementation(async ({ sourcePath }: IStoredFile) => {
			const { width, height } = await sharp(
				await readFile(sourcePath)
			).metadata()
			savedSize = [width, height]
			await remove(sourcePath)
		})
		service = new MediaService(
			transcoder as unknown as TranscoderService,
			new ImageService(),
			processing as unknown as VideoProcessingService,
			storage as unknown as StorageProvider
		)
	})

	afterEach(async () => {
		vi.restoreAllMocks()
		await remove(workDir)
	})

	it('rejects a file whose content differs from its type and removes it', async () => {
		const file = await createFile(Buffer.from('<script></script>'), 'image/png')

		await expect(service.save(file, 'avatars')).rejects.toThrow(
			BadRequestException
		)
		expect(await pathExists(file.path)).toBe(false)
	})

	it('rejects a broken image', async () => {
		const file = await createFile(
			Buffer.from('89504e470d0a1a0a00000000', 'hex'),
			'image/png'
		)

		await expect(service.save(file, 'avatars')).rejects.toThrow(
			'Image file cannot be read'
		)
		expect(await readdir(workDir)).toEqual([])
	})

	it('stores a reduced WebP image under a generated name', async () => {
		const png = await sharp({
			create: { width: 900, height: 600, channels: 3, background: 'red' }
		})
			.png()
			.toBuffer()
		const { url, name } = await service.save(
			await createFile(png, 'image/png'),
			'avatars'
		)

		expect(url).toBe(`/uploads/avatars/${name}`)
		expect(savedSize).toEqual([512, 341])
		expect(name).toMatch(/\.webp$/)
		expect(storage.save).toHaveBeenCalledWith(
			expect.objectContaining({
				key: `avatars/${name}`,
				contentType: 'image/webp'
			})
		)
		expect(await readdir(workDir)).toEqual([])
	})

	it('rejects a video that cannot be read', async () => {
		transcoder.getMetadata.mockRejectedValue(new Error('broken'))
		const file = await createFile(MP4, 'video/mp4')

		await expect(service.save(file, 'videos')).rejects.toThrow(
			'Video file cannot be read'
		)
		expect(await pathExists(file.path)).toBe(false)
	})

	it('hands a valid video over for processing', async () => {
		transcoder.getMetadata.mockResolvedValue({
			width: 640,
			height: 360,
			duration: 5
		})
		const file = await createFile(MP4, 'video/mp4')

		const { name, maxResolution } = await service.save(file, 'videos')

		expect(processing.start).toHaveBeenCalledWith(name, file.path)
		expect(maxResolution).toBe('360p')
	})
})
