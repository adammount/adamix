import { ReportReason } from '@/generated/prisma'
import {
	IsEnum,
	IsOptional,
	IsString,
	MaxLength,
	ValidateIf
} from 'class-validator'

export class CreateReportDto {
	@IsEnum(ReportReason)
	reason: ReportReason

	@IsOptional()
	@IsString()
	@MaxLength(1000)
	text?: string

	@ValidateIf(({ commentId }: CreateReportDto) => !commentId)
	@IsString()
	videoId?: string

	@IsOptional()
	@IsString()
	commentId?: string
}
