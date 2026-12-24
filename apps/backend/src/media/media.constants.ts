export const MEDIA_FOLDERS = [
	'avatars',
	'banners',
	'thumbnails',
	'videos'
] as const

export type MediaFolder = (typeof MEDIA_FOLDERS)[number]

export type ImageFolder = Exclude<MediaFolder, 'videos'>

export const MAX_IMAGE_SIDE: Record<ImageFolder, number> = {
	avatars: 512,
	banners: 2560,
	thumbnails: 1280
}

export const MAX_VIDEO_SIZE = 3 * 1024 * 1024 * 1024
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024

export const IMAGE_MIME_TYPES = [
	'image/jpeg',
	'image/jpg',
	'image/png',
	'image/webp'
]

export const VIDEO_MIME_TYPES = [
	'video/mp4',
	'video/quicktime',
	'video/webm',
	'video/x-matroska'
]

export const PROCESSING_FAILED = -1
export const PROCESSING_DONE = 100
