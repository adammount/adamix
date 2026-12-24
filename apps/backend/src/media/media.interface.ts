import type { EnumVideoPlayerQuality } from '@/video/dto/video.types'

export interface IMediaResponse {
	url: string
	name: string
	maxResolution?: EnumVideoPlayerQuality
	duration?: number
}

export interface IVideoMetadata {
	width: number
	height: number
	duration: number
}
