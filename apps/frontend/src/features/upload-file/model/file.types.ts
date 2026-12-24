import type { EnumVideoPlayerQuality } from '@/entities/video'

export type UploadFolder = 'avatars' | 'banners' | 'thumbnails' | 'videos'

export interface IFileResponse {
	url: string
	name: string
	maxResolution?: EnumVideoPlayerQuality
	duration?: number
}

export interface IProcessingStatus {
	fileName: string
	status: number
}
