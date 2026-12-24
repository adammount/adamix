import { EnumVideoPlayerQuality } from '@/video/dto/video.types'

export interface IResolution {
	name: EnumVideoPlayerQuality
	width: number
	height: number
}

export const RESOLUTIONS: IResolution[] = [
	{ name: EnumVideoPlayerQuality['4K'], width: 3840, height: 2160 },
	{ name: EnumVideoPlayerQuality['2K'], width: 2560, height: 1440 },
	{ name: EnumVideoPlayerQuality['1080p'], width: 1920, height: 1080 },
	{ name: EnumVideoPlayerQuality['720p'], width: 1280, height: 720 },
	{ name: EnumVideoPlayerQuality['480p'], width: 854, height: 480 },
	{ name: EnumVideoPlayerQuality['360p'], width: 640, height: 360 }
]

export const LOWEST_RESOLUTION = RESOLUTIONS[RESOLUTIONS.length - 1]

export function getAvailableResolutions(width: number, height: number) {
	const matched = RESOLUTIONS.filter(
		resolution => resolution.width <= width && resolution.height <= height
	)

	return matched.length ? matched : [LOWEST_RESOLUTION]
}
