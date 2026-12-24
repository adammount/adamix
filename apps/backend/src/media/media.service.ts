import {
	STORAGE_PROVIDER,
	type StorageProvider
} from '@/storage/storage.provider'
import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common'
import { randomUUID } from 'crypto'
import { remove } from 'fs-extra'
import { matchesSignature, readFileHeader } from './file-signature.util'
import { ImageService } from './image.service'
import {
	MAX_IMAGE_SIDE,
	MAX_IMAGE_SIZE,
	type ImageFolder,
	type MediaFolder
} from './media.constants'
import type { IMediaResponse } from './media.interface'
import { getAvailableResolutions } from './resolution.data'
import { TranscoderService } from './transcoder.service'
import { VideoProcessingService } from './video-processing.service'

@Injectable()
export class MediaService {
	private readonly logger = new Logger(MediaService.name)

	constructor(
		private readonly transcoder: TranscoderService,
		private readonly images: ImageService,
		private readonly processing: VideoProcessingService,
		@Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider
	) {}

	async save(
		file: Express.Multer.File | undefined,
		folder: MediaFolder
	): Promise<IMediaResponse> {
		if (!file) throw new BadRequestException('No file provided')

		try {
			const header = await readFileHeader(file.path)
			if (!matchesSignature(header, file.mimetype)) {
				throw new BadRequestException('File content does not match its type')
			}

			return folder === 'videos'
				? await this.saveVideo(file)
				: await this.saveImage(file, folder)
		} catch (err) {
			await remove(file.path)
			throw err
		}
	}

	private async saveImage(file: Express.Multer.File, folder: ImageFolder) {
		if (file.size > MAX_IMAGE_SIZE) {
			throw new BadRequestException('Image is too big')
		}

		const name = `${randomUUID()}.webp`
		const outputPath = `${file.path}.webp`

		try {
			await this.images.convertToWebp(
				file.path,
				outputPath,
				MAX_IMAGE_SIDE[folder]
			)
			await this.storage.save({
				key: `${folder}/${name}`,
				sourcePath: outputPath,
				contentType: 'image/webp',
				isPublic: true
			})
		} finally {
			await Promise.allSettled([remove(file.path), remove(outputPath)])
		}

		return { url: `/uploads/${folder}/${name}`, name }
	}

	private async saveVideo(file: Express.Multer.File) {
		const metadata = await this.transcoder.getMetadata(file.path).catch(err => {
			this.logger.warn(`Unreadable video: ${err}`)
			throw new BadRequestException('Video file cannot be read')
		})
		const resolutions = getAvailableResolutions(metadata.width, metadata.height)
		const name = `${randomUUID()}.mp4`

		await this.processing.start(name, file.path)

		return {
			url: `/uploads/videos/${resolutions[0].name}/${name}`,
			name,
			maxResolution: resolutions[0].name,
			duration: metadata.duration
		}
	}
}
