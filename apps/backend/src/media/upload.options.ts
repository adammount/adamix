import { BadRequestException } from '@nestjs/common'
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface'
import { tmpdir } from 'os'
import { join } from 'path'
import {
	IMAGE_MIME_TYPES,
	MAX_VIDEO_SIZE,
	MEDIA_FOLDERS,
	VIDEO_MIME_TYPES
} from './media.constants'

export function getUploadError(folder: unknown, mimetype: string) {
	if (!MEDIA_FOLDERS.some(allowedFolder => allowedFolder === folder)) {
		return 'Invalid folder name'
	}

	const isAllowedType =
		folder === 'videos'
			? VIDEO_MIME_TYPES.includes(mimetype)
			: IMAGE_MIME_TYPES.includes(mimetype)

	return isAllowedType ? null : 'Unsupported file type'
}

export const uploadOptions: MulterOptions = {
	dest: join(tmpdir(), 'adamix-uploads'),
	limits: { fileSize: MAX_VIDEO_SIZE, files: 1 },
	fileFilter: (req, file, callback) => {
		const error = getUploadError(req.query.folder ?? 'videos', file.mimetype)

		if (error) callback(new BadRequestException(error), false)
		else callback(null, true)
	}
}
