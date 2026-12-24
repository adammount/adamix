import { PaginationQueryDto } from '@/dto/pagination.dto'
import { IsIn, IsOptional } from 'class-validator'

export const VIDEO_SORTS = ['newest', 'oldest', 'popular'] as const
export const VIDEO_DURATIONS = ['short', 'medium', 'long'] as const
export const UPLOAD_PERIODS = ['day', 'week', 'month', 'year'] as const

export type VideoSort = (typeof VIDEO_SORTS)[number]
export type VideoDuration = (typeof VIDEO_DURATIONS)[number]
export type UploadPeriod = (typeof UPLOAD_PERIODS)[number]

export class VideoQueryDto extends PaginationQueryDto {
	@IsOptional()
	@IsIn(VIDEO_SORTS)
	sort?: VideoSort

	@IsOptional()
	@IsIn(VIDEO_DURATIONS)
	duration?: VideoDuration

	@IsOptional()
	@IsIn(UPLOAD_PERIODS)
	uploaded?: UploadPeriod
}
