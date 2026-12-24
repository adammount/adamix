import type { PrismaService } from '@/prisma/prisma.service'
import type { StorageProvider } from '@/storage/storage.provider'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TranscoderService } from './transcoder.service'
import { VideoProcessingService } from './video-processing.service'

const getName = (digit: number) =>
	`${digit}2345678-1234-1234-1234-123456789abc.mp4`

describe('VideoProcessingService', () => {
	const rows = new Map<string, number>()
	const videoProcessing = {
		findMany: vi.fn(() =>
			Promise.resolve([...rows.keys()].map(fileName => ({ fileName })))
		),
		create: vi.fn(({ data }: { data: { fileName: string } }) => {
			rows.set(data.fileName, 0)
			return Promise.resolve()
		}),
		count: vi.fn(({ where }: { where: { fileName: string } }) =>
			Promise.resolve(rows.has(where.fileName) ? 1 : 0)
		),
		update: vi.fn(({ where }: { where: { fileName: string } }) => {
			const attempts = (rows.get(where.fileName) ?? 0) + 1
			rows.set(where.fileName, attempts)
			return Promise.resolve({ attempts })
		}),
		delete: vi.fn(({ where }: { where: { fileName: string } }) => {
			rows.delete(where.fileName)
			return Promise.resolve()
		})
	}
	const storage = {
		save: vi.fn(),
		download: vi.fn(),
		delete: vi.fn(),
		exists: vi.fn()
	}
	const transcoder = { getMetadata: vi.fn(), convert: vi.fn() }
	let service: VideoProcessingService

	beforeEach(() => {
		rows.clear()
		vi.clearAllMocks()
		storage.exists.mockResolvedValue(true)
		transcoder.getMetadata.mockResolvedValue({ width: 640, height: 360 })
		transcoder.convert.mockReset()
		service = new VideoProcessingService(
			{ videoProcessing } as unknown as PrismaService,
			transcoder as unknown as TranscoderService,
			storage as unknown as StorageProvider
		)
	})

	it('processes videos one at a time', async () => {
		let active = 0
		let peak = 0
		transcoder.convert.mockImplementation(async () => {
			peak = Math.max(peak, ++active)
			await new Promise(resolve => setTimeout(resolve, 5))
			active--
		})

		await Promise.all([1, 2, 3].map(id => service.start(getName(id), 'path')))
		expect(await service.getStatus(getName(3))).toBe(0)

		await vi.waitFor(() => expect(rows.size).toBe(0))
		expect(transcoder.convert).toHaveBeenCalledTimes(3)
		expect(peak).toBe(1)
		expect(await service.getStatus(getName(3))).toBe(100)
	})

	it('continues unfinished videos after a restart', async () => {
		rows.set(getName(1), 1)

		await service.onApplicationBootstrap()

		await vi.waitFor(() => expect(rows.size).toBe(0))
		expect(transcoder.convert).toHaveBeenCalledTimes(1)
	})

	it('gives up on a video that keeps crashing the server', async () => {
		rows.set(getName(1), 3)

		await service.onApplicationBootstrap()

		await vi.waitFor(() => expect(rows.size).toBe(0))
		expect(transcoder.convert).not.toHaveBeenCalled()
	})

	it('reports a failure and removes partial results', async () => {
		transcoder.convert.mockRejectedValue(new Error('ffmpeg failed'))
		storage.exists.mockResolvedValue(false)

		await service.start(getName(1), 'path')

		await vi.waitFor(() => expect(rows.size).toBe(0))
		expect(await service.getStatus(getName(1))).toBe(-1)
		expect(storage.delete).toHaveBeenCalledWith(`videos/360p/${getName(1)}`)
	})

	it('keeps the video for the next start when the server stops', async () => {
		transcoder.convert.mockImplementation(() => {
			service.onModuleDestroy()
			return Promise.reject(new Error('killed'))
		})

		await service.start(getName(1), 'path')

		await vi.waitFor(() => expect(transcoder.convert).toHaveBeenCalled())
		await new Promise(resolve => setTimeout(resolve, 20))
		expect(rows.has(getName(1))).toBe(true)
		expect(storage.delete).not.toHaveBeenCalled()
	})
})
