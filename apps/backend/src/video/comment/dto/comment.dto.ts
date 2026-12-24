import { PickType } from '@nestjs/mapped-types'
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator'

export class CreateCommentDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(2000)
	text: string

	@IsString()
	@IsNotEmpty()
	videoId: string

	@IsOptional()
	@IsString()
	parentId?: string
}

export class UpdateCommentDto extends PickType(CreateCommentDto, ['text']) {}
