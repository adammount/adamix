import type { EnumVideoPlayerQuality } from '../model/video-qualities'

export function getVideoUrl(quality: EnumVideoPlayerQuality, fileName: string) {
	return `/uploads/videos/${quality}/${fileName}`
}
