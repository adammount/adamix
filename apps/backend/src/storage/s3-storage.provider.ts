import {
	AbortMultipartUploadCommand,
	DeleteObjectCommand,
	GetObjectCommand,
	HeadObjectCommand,
	ListMultipartUploadsCommand,
	paginateListObjectsV2,
	NotFound,
	S3Client
} from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createReadStream, createWriteStream } from 'fs'
import { remove, stat } from 'fs-extra'
import { Readable } from 'stream'
import { pipeline } from 'stream/promises'
import type {
	IStoredFile,
	IStoredFileInfo,
	StorageProvider
} from './storage.provider'

const SIGNED_URL_TTL_SECONDS = 6 * 60 * 60
const CACHE_CONTROL = 'public, max-age=31536000, immutable'

@Injectable()
export class S3StorageProvider implements StorageProvider {
	private readonly client: S3Client
	private readonly endpoint: string
	private readonly bucket: string
	private readonly prefix: string

	constructor(configService: ConfigService) {
		const trimSlashes = (value: string) => value.replace(/^\/+|\/+$/g, '')
		const getRequired = (name: string) => {
			const value = configService.get<string>(name)
			if (!value) throw new Error(`${name} is not set`)
			return value
		}

		this.endpoint = trimSlashes(getRequired('S3_ENDPOINT'))
		this.bucket = getRequired('S3_BUCKET')
		this.prefix = trimSlashes(
			configService.get<string>('S3_PREFIX') || 'adamix'
		)
		this.client = new S3Client({
			region: configService.get<string>('S3_REGION') || 'ru-central1',
			endpoint: this.endpoint,
			forcePathStyle: true,
			requestChecksumCalculation: 'WHEN_REQUIRED',
			responseChecksumValidation: 'WHEN_REQUIRED',
			credentials: {
				accessKeyId: getRequired('S3_ACCESS_KEY'),
				secretAccessKey: getRequired('S3_SECRET_KEY')
			}
		})
	}

	async save({ key, sourcePath, contentType, isPublic }: IStoredFile) {
		const { size } = await stat(sourcePath)

		await new Upload({
			client: this.client,
			params: {
				...this.getLocation(key),
				Body: createReadStream(sourcePath),
				ContentLength: size,
				ContentType: contentType,
				CacheControl: CACHE_CONTROL,
				ACL: isPublic ? 'public-read' : 'private'
			}
		}).done()

		await remove(sourcePath)
	}

	async delete(key: string) {
		await this.client.send(new DeleteObjectCommand(this.getLocation(key)))
	}

	async exists(key: string) {
		try {
			await this.client.send(new HeadObjectCommand(this.getLocation(key)))
			return true
		} catch (err) {
			if (err instanceof NotFound) return false
			throw err
		}
	}

	async list() {
		const root = `${this.prefix}/`
		const files: IStoredFileInfo[] = []
		const pages = paginateListObjectsV2(
			{ client: this.client },
			{ Bucket: this.bucket, Prefix: root }
		)

		for await (const { Contents = [] } of pages) {
			for (const { Key, LastModified } of Contents) {
				if (!Key) continue
				files.push({
					key: Key.slice(root.length),
					lastModified: LastModified ?? null
				})
			}
		}

		return files
	}

	async download(key: string, targetPath: string) {
		const { Body } = await this.client.send(
			new GetObjectCommand(this.getLocation(key))
		)
		if (!(Body instanceof Readable)) throw new Error(`${key} has no content`)

		await pipeline(Body, createWriteStream(targetPath))
	}

	async abortUnfinishedUploads(startedBefore: Date) {
		const { Uploads = [] } = await this.client.send(
			new ListMultipartUploadsCommand({
				Bucket: this.bucket,
				Prefix: `${this.prefix}/`
			})
		)
		const unfinished = Uploads.filter(
			({ Key, Initiated }) =>
				Key?.startsWith(`${this.prefix}/`) &&
				Initiated &&
				Initiated < startedBefore
		)

		for (const { Key, UploadId } of unfinished) {
			await this.client.send(
				new AbortMultipartUploadCommand({ Bucket: this.bucket, Key, UploadId })
			)
		}

		return unfinished.length
	}

	getPublicUrl(key: string) {
		return `${this.endpoint}/${this.bucket}/${this.prefix}/${key}`
	}

	getSignedUrl(key: string, downloadName?: string) {
		return getSignedUrl(
			this.client,
			new GetObjectCommand({
				...this.getLocation(key),
				...(downloadName && {
					ResponseContentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(downloadName)}`
				})
			}),
			{ expiresIn: SIGNED_URL_TTL_SECONDS }
		)
	}

	private getLocation(key: string) {
		return { Bucket: this.bucket, Key: `${this.prefix}/${key}` }
	}
}
