import { PartialType } from '@nestjs/mapped-types'
import {
	ArrayMaxSize,
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength,
	Min
} from 'class-validator'
import { EnumVideoPlayerQuality } from './video.types'

export class CreateVideoDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	title: string

	@IsString()
	@MaxLength(10_000)
	description: string

	@IsString()
	@IsNotEmpty()
	thumbnailUrl: string

	@IsString()
	@IsNotEmpty()
	videoFileName: string

	@IsOptional()
	@IsEnum(EnumVideoPlayerQuality)
	maxResolution?: EnumVideoPlayerQuality

	@IsOptional()
	@IsInt()
	@Min(0)
	duration?: number

	@IsOptional()
	@IsBoolean()
	isPublic?: boolean

	@IsOptional()
	@IsArray()
	@ArrayMaxSize(30)
	@IsString({ each: true })
	tags?: string[]

	@IsOptional()
	@IsArray()
	@ArrayMaxSize(10)
	@IsString({ each: true })
	categories?: string[]
}

export class UpdateVideoDto extends PartialType(CreateVideoDto) {}
