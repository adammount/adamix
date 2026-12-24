import type { PrismaService } from '@/prisma/prisma.service'
import type { StorageProvider } from '@/storage/storage.provider'
import { ConfigService } from '@nestjs/config'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MediaReconciliationService } from './media-reconciliation.service'

const DAY = 24 * 60 * 60 * 1000
const NOW = 100 * DAY
const getId = (digit: number) => `${digit}2345678-1234-1234-1234-123456789abc`
const file = (key: string, age = 2 * DAY) => ({
	key,
	lastModified: new Date(NOW - age)
})

describe('MediaReconciliationService', () => {
	const prisma = {
		video: { findMany: vi.fn() },
		channel: { findMany: vi.fn() },
		playlist: { findMany: vi.fn() },
		videoProcessing: { findMany: vi.fn() }
	}
	const storage = { list: vi.fn(), delete: vi.fn() }
	const service = new MediaReconciliationService(
		prisma as unknown as PrismaService,
		storage as unknown as StorageProvider,
		new ConfigService({})
	)

	beforeEach(() => {
		vi.resetAllMocks()
		prisma.video.findMany.mockResolvedValue([
			{
				thumbnailUrl: `/uploads/thumbnails/${getId(1)}.webp`,
				videoFileName: `${getId(2)}.mp4`
			}
		])
		prisma.channel.findMany.mockResolvedValue([
			{ avatarUrl: `/uploads/avatars/${getId(3)}.png`, bannerUrl: null }
		])
		prisma.playlist.findMany.mockResolvedValue([{ coverUrl: null }])
		prisma.videoProcessing.findMany.mockResolvedValue([
			{ fileName: `${getId(6)}.mp4` }
		])
	})

	it('deletes only old files that nothing refers to', async () => {
		storage.list.mockResolvedValue([
			file(`thumbnails/${getId(1)}.webp`),
			file(`videos/360p/${getId(2)}.mp4`),
			file(`avatars/${getId(3)}.png`),
			file(`videos/720p/${getId(4)}.mp4`),
			file(`originals/${getId(6)}.mp4`),
			file(`originals/${getId(7)}.mp4`),
			file('avatars/1a2b3c4dabcd.jpg'),
			file(`avatars/${getId(5)}.webp`, DAY / 2),
			file('something-else.txt')
		])

		expect(await service.removeOrphans(NOW)).toEqual({ scanned: 8, deleted: 3 })
		expect(storage.delete.mock.calls).toEqual([
			[`videos/720p/${getId(4)}.mp4`],
			[`originals/${getId(7)}.mp4`],
			['avatars/1a2b3c4dabcd.jpg']
		])
	})

	it('deletes nothing when the database has no media', async () => {
		prisma.video.findMany.mockResolvedValue([])
		prisma.channel.findMany.mockResolvedValue([])
		prisma.videoProcessing.findMany.mockResolvedValue([])
		storage.list.mockResolvedValue([file(`avatars/${getId(5)}.webp`)])

		expect((await service.removeOrphans(NOW)).deleted).toBe(0)
	})

	it('does nothing on schedule unless enabled', async () => {
		await service.handleSchedule()

		expect(storage.list).not.toHaveBeenCalled()
	})
})
