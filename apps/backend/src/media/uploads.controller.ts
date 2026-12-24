import { REFRESH_TOKEN_COOKIE } from '@/auth/auth.constants'
import {
	STORAGE_PROVIDER,
	type StorageProvider
} from '@/storage/storage.provider'
import {
	Controller,
	Get,
	Inject,
	NotFoundException,
	Param,
	Query,
	Req,
	Res
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { getServedVideoName, isServedImageKey } from './stored-file.util'
import { VideoAccessService } from './video-access.service'

const IMAGE_CACHE_CONTROL = 'public, max-age=3600'
const VIDEO_CACHE_CONTROL = 'private, max-age=300'

@Controller('uploads')
export class UploadsController {
	constructor(
		@Inject(STORAGE_PROVIDER) private readonly storage: StorageProvider,
		private readonly videoAccess: VideoAccessService
	) {}

	@Get('*path')
	async redirectToStorage(
		@Param('path') path: string[],
		@Query('download') downloadName: unknown,
		@Req() req: Request,
		@Res() res: Response
	) {
		const key = path.join('/')

		if (isServedImageKey(key)) {
			res.setHeader('Cache-Control', IMAGE_CACHE_CONTROL)
			res.redirect(this.storage.getPublicUrl(key))
			return
		}

		const videoName = getServedVideoName(key)
		const refreshToken: string | undefined = req.cookies?.[REFRESH_TOKEN_COOKIE]

		if (
			!videoName ||
			!(await this.videoAccess.canWatch(videoName, refreshToken))
		) {
			throw new NotFoundException('File not found')
		}

		const name = typeof downloadName === 'string' ? downloadName : undefined
		res.setHeader('Cache-Control', VIDEO_CACHE_CONTROL)
		res.redirect(await this.storage.getSignedUrl(key, name))
	}
}
