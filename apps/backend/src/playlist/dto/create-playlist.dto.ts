import {
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
	MaxLength
} from 'class-validator'

export class CreatePlaylistDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(150)
	title: string

	@IsOptional()
	@IsBoolean()
	isPublic?: boolean

	@IsString()
	@IsOptional()
	videoPublicId?: string
}
