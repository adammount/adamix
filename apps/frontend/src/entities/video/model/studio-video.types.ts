import type { IVideo } from './video.types'

export interface IVideoFormData
	extends
		Pick<IVideo, 'title' | 'description' | 'thumbnailUrl' | 'videoFileName' | 'isPublic'>,
		Partial<Pick<IVideo, 'maxResolution' | 'duration'>> {
	tags: string[]
	categories: string[]
}
