import { PrismaService } from '@/prisma/prisma.service'
import {
	STORAGE_PROVIDER,
	type StorageProvider
} from '@/storage/storage.provider'
import {
	Inject,
	Injectable,
	Logger,
	type OnApplicationBootstrap,
	type OnModuleDestroy
} from '@nestjs/common'
import { mkdtemp, remove } from 'fs-extra'
import { tmpdir } from 'os'
import { join } from 'path'
import { PROCESSING_DONE, PROCESSING_FAILED } from './media.constants'
import {
	getAvailableResolutions,
	LOWEST_RESOLUTION,
	RESOLUTIONS
} from './resolution.data'
import {
	getOriginalKey,
	getVideoKey,
	isStoredVideoName
} from './stored-file.util'
import { TranscoderService } from './transcoder.service'

const MAX_ATTEMPTS = 3

@Injectable()
export class VideoProcessingService
	implements OnApplicationBootstrap, OnModuleDestroy
{
	private readonly logger = new Logger(VideoProcessingService.name)
	private readonly progressByFile = new Map<string, number>()
	private queue = Promise.resolve()
	private isStopping = false

	constructor(
		private readonly prisma: PrismaService,
		private readonly transcoder: TranscoderService,
		@Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider
	) {}

	async onApplicationBootstrap() {
		const unfinished = await this.prisma.videoProcessing.findMany({
			orderBy: { createdAt: 'asc' }
		})
		unfinished.forEach(({ fileName }) => this.enqueue(fileName))
	}

	onModuleDestroy() {
		this.isStopping = true
	}

	async start(fileName: string, sourcePath: string) {
		await this.storage.save({
			key: getOriginalKey(fileName),
			sourcePath,
			contentType: 'application/octet-stream',
			isPublic: false
		})
		await this.prisma.videoProcessing.create({ data: { fileName } })
		this.enqueue(fileName)
	}

	async getStatus(fileName: string) {
		if (!isStoredVideoName(fileName)) return PROCESSING_FAILED

		const isUnfinished = await this.prisma.videoProcessing.count({
			where: { fileName }
		})
		if (isUnfinished) return this.progressByFile.get(fileName) ?? 0

		const lastKey = getVideoKey(LOWEST_RESOLUTION.name, fileName)
		return (await this.storage.exists(lastKey))
			? PROCESSING_DONE
			: PROCESSING_FAILED
	}

	private enqueue(fileName: string) {
		this.queue = this.queue
			.then(() => this.process(fileName))
			.catch(err => this.logger.error(`Queue error: ${fileName}`, err))
	}

	private async process(fileName: string) {
		if (this.isStopping) return

		const { attempts } = await this.prisma.videoProcessing.update({
			where: { fileName },
			data: { attempts: { increment: 1 } }
		})
		const workDir = await mkdtemp(join(tmpdir(), 'adamix-processing-'))

		try {
			if (attempts > MAX_ATTEMPTS) throw new Error('Too many attempts')
			await this.transcode(fileName, workDir)
		} catch (err) {
			if (this.isStopping) return

			this.logger.error(`Video processing failed: ${fileName}`, err)
			await this.removeOutputs(fileName)
		} finally {
			this.progressByFile.delete(fileName)
			await remove(workDir)
		}

		await this.prisma.videoProcessing.delete({ where: { fileName } })
		await this.storage.delete(getOriginalKey(fileName))
	}

	private async transcode(fileName: string, workDir: string) {
		const inputPath = join(workDir, 'original')
		await this.storage.download(getOriginalKey(fileName), inputPath)

		const { width, height } = await this.transcoder.getMetadata(inputPath)
		const resolutions = getAvailableResolutions(width, height)

		for (const [index, resolution] of resolutions.entries()) {
			const outputPath = join(workDir, `${resolution.name}.mp4`)

			await this.transcoder.convert({
				inputPath,
				outputPath,
				height: resolution.height,
				onProgress: percent => {
					const progress = ((index + percent / 100) / resolutions.length) * 100
					this.progressByFile.set(fileName, Math.min(progress, 99))
				}
			})
			await this.storage.save({
				key: getVideoKey(resolution.name, fileName),
				sourcePath: outputPath,
				contentType: 'video/mp4',
				isPublic: false
			})
		}
	}

	private async removeOutputs(fileName: string) {
		await Promise.allSettled(
			RESOLUTIONS.map(({ name }) =>
				this.storage.delete(getVideoKey(name, fileName))
			)
		)
	}
}
