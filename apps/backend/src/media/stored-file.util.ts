import { RESOLUTIONS } from './resolution.data'

const UUID = '[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}'
const LEGACY_ID = '[0-9a-f]{12}'
const ID = `(?:${UUID}|${LEGACY_ID})`
const RESOLUTION_NAMES = RESOLUTIONS.map(({ name }) => name).join('|')
const IMAGE_FOLDERS = '(?:avatars|banners|thumbnails)'
const SAFE_NAME = '[\\w-][\\w.-]*'

const IMAGE_KEY = `${IMAGE_FOLDERS}/${ID}\\.(?:[jJ][pP][eE]?[gG]|[pP][nN][gG]|[wW][eE][bB][pP])`
const VIDEO_NAME = `${ID}\\.mp4`
const VIDEO_KEY = `videos/(?:${RESOLUTION_NAMES})/${VIDEO_NAME}`
const ORIGINAL_KEY = `originals/${VIDEO_NAME}`

const IMAGE_URL_PATTERN = new RegExp(`^/uploads/(${IMAGE_KEY})$`)
const VIDEO_NAME_PATTERN = new RegExp(`^${VIDEO_NAME}$`)
const STORED_KEY_PATTERN = new RegExp(
	`^(?:${IMAGE_KEY}|${VIDEO_KEY}|${ORIGINAL_KEY})$`
)
const SERVED_IMAGE_PATTERN = new RegExp(`^${IMAGE_FOLDERS}/${SAFE_NAME}$`)
const SERVED_VIDEO_PATTERN = new RegExp(
	`^videos/(?:${RESOLUTION_NAMES})/(${SAFE_NAME})$`
)

export function getStoredImageKey(url: string) {
	return IMAGE_URL_PATTERN.exec(url)?.[1] ?? null
}

export function isStoredVideoName(fileName: string) {
	return VIDEO_NAME_PATTERN.test(fileName)
}

export function isStoredKey(key: string) {
	return STORED_KEY_PATTERN.test(key)
}

export function isServedImageKey(key: string) {
	return SERVED_IMAGE_PATTERN.test(key)
}

export function getServedVideoName(key: string) {
	return SERVED_VIDEO_PATTERN.exec(key)?.[1] ?? null
}

export function getVideoKey(resolutionName: string, fileName: string) {
	return `videos/${resolutionName}/${fileName}`
}

export function getOriginalKey(fileName: string) {
	return `originals/${fileName}`
}
