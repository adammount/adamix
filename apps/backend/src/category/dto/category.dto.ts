import { PartialType } from '@nestjs/mapped-types'
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator'

export class CreateCategoryDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(50)
	name: string

	@Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/)
	@MaxLength(50)
	slug: string
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
