import { PrismaService } from '@/prisma/prisma.service'
import {
	STORAGE_PROVIDER,
	type StorageProvider
} from '@/storage/storage.provider'
import { Inject, Injectable, Logger } from '@nestjs/common'
import {
	getStoredImageKey,
	getVideoKey,
	isStoredVideoName
} from './stored-file.util'
import { RESOLUTIONS } from './resolution.data'

interface IRemovedMedia {
	imageUrls?: (string | null | undefined)[]
	videoFileNames?: string[]
}

@Injectable()
export class MediaCleanupService {
	private readonly logger = new Logger(MediaCleanupService.name)

	constructor(
		private readonly prisma: PrismaService,
		@Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider
	) {}

	async removeUnused({ imageUrls = [], videoFileNames = [] }: IRemovedMedia) {
		try {
			for (const url of new Set(imageUrls)) await this.removeImage(url)
			for (const name of new Set(videoFileNames)) await this.removeVideo(name)
		} catch (err) {
			this.logger.error('Unused media was not removed', err)
		}
	}

	private async removeImage(url?: string | null) {
		const key = url && getStoredImageKey(url)
		if (!url || !key) return

		const usages = await Promise.all([
			this.prisma.video.count({ where: { thumbnailUrl: url } }),
			this.prisma.channel.count({
				where: { OR: [{ avatarUrl: url }, { bannerUrl: url }] }
			}),
			this.prisma.playlist.count({ where: { coverUrl: url } })
		])
		if (usages.some(Boolean)) return

		await this.storage.delete(key)
	}

	private async removeVideo(videoFileName: string) {
		if (!isStoredVideoName(videoFileName)) return
		if (await this.prisma.video.count({ where: { videoFileName } })) return

		await Promise.all(
			RESOLUTIONS.map(({ name }) =>
				this.storage.delete(getVideoKey(name, videoFileName))
			)
		)
	}
}
