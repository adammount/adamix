import { PrismaService } from '@/prisma/prisma.service'
import {
	STORAGE_PROVIDER,
	type StorageProvider
} from '@/storage/storage.provider'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Cron, CronExpression } from '@nestjs/schedule'
import { RESOLUTIONS } from './resolution.data'
import {
	getOriginalKey,
	getStoredImageKey,
	getVideoKey,
	isStoredKey
} from './stored-file.util'

const GRACE_PERIOD_MS = 24 * 60 * 60 * 1000

@Injectable()
export class MediaReconciliationService {
	private readonly logger = new Logger(MediaReconciliationService.name)
	private readonly isEnabled: boolean

	constructor(
		private readonly prisma: PrismaService,
		@Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider,
		configService: ConfigService
	) {
		this.isEnabled =
			configService.get<string>('RECONCILIATION_ENABLED') === 'true'
	}

	@Cron(CronExpression.EVERY_DAY_AT_4AM, {
		name: 'reconcile-storage',
		waitForCompletion: true
	})
	async handleSchedule() {
		if (!this.isEnabled) return

		try {
			const { scanned, deleted } = await this.removeOrphans()
			this.logger.log(`Storage checked: ${scanned} files, ${deleted} deleted`)
		} catch (err) {
			this.logger.error('Storage check failed', err)
		}

		try {
			const startedBefore = new Date(Date.now() - GRACE_PERIOD_MS)
			await this.storage.abortUnfinishedUploads(startedBefore)
		} catch (err) {
			this.logger.warn(`Unfinished uploads were not removed: ${err}`)
		}
	}

	async removeOrphans(now = Date.now()) {
		const files = (await this.storage.list()).filter(({ key }) =>
			isStoredKey(key)
		)
		const usedKeys = await this.getUsedKeys()
		const result = { scanned: files.length, deleted: 0 }

		if (!usedKeys.size) {
			if (files.length) {
				this.logger.warn('No media in the database, nothing is deleted')
			}
			return result
		}

		const orphans = files.filter(
			({ key, lastModified }) =>
				!usedKeys.has(key) &&
				lastModified &&
				now - lastModified.getTime() > GRACE_PERIOD_MS
		)

		for (const { key } of orphans) {
			try {
				await this.storage.delete(key)
				result.deleted++
			} catch (err) {
				this.logger.warn(`Orphan ${key} was not deleted: ${err}`)
			}
		}

		return result
	}

	private async getUsedKeys() {
		const [videos, channels, playlists, processing] = await Promise.all([
			this.prisma.video.findMany({
				select: { thumbnailUrl: true, videoFileName: true }
			}),
			this.prisma.channel.findMany({
				select: { avatarUrl: true, bannerUrl: true }
			}),
			this.prisma.playlist.findMany({ select: { coverUrl: true } }),
			this.prisma.videoProcessing.findMany({ select: { fileName: true } })
		])

		const imageKeys = [
			...videos.map(({ thumbnailUrl }) => thumbnailUrl),
			...channels.flatMap(({ avatarUrl, bannerUrl }) => [avatarUrl, bannerUrl]),
			...playlists.map(({ coverUrl }) => coverUrl)
		].map(url => url && getStoredImageKey(url))

		const processedNames = processing.map(({ fileName }) => fileName)
		const videoKeys = [
			...videos.map(({ videoFileName }) => videoFileName),
			...processedNames
		].flatMap(fileName =>
			RESOLUTIONS.map(({ name }) => getVideoKey(name, fileName))
		)

		return new Set(
			[
				...imageKeys,
				...videoKeys,
				...processedNames.map(getOriginalKey)
			].filter(key => !!key && isStoredKey(key))
		)
	}
}
