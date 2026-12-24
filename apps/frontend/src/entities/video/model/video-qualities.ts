export enum EnumVideoPlayerQuality {
	'4K' = '4K',
	'2K' = '2K',
	'1080p' = '1080p',
	'720p' = '720p',
	'480p' = '480p',
	'360p' = '360p'
}

export const VIDEO_QUALITIES: EnumVideoPlayerQuality[] = [
	EnumVideoPlayerQuality['4K'],
	EnumVideoPlayerQuality['2K'],
	EnumVideoPlayerQuality['1080p'],
	EnumVideoPlayerQuality['720p'],
	EnumVideoPlayerQuality['480p'],
	EnumVideoPlayerQuality['360p']
]

export function getAvailableQualities(maxResolution: EnumVideoPlayerQuality) {
	const startIndex = VIDEO_QUALITIES.indexOf(maxResolution)
	return startIndex === -1 ? VIDEO_QUALITIES.slice(-1) : VIDEO_QUALITIES.slice(startIndex)
}
