import { Type } from 'class-transformer'
import {
	IsEmail,
	IsOptional,
	IsString,
	Matches,
	MaxLength,
	MinLength,
	ValidateNested
} from 'class-validator'

export class UpdateChannelDto {
	@IsString()
	@MaxLength(60)
	@Matches(/^[^\s/?#%]+$/, {
		message: 'Slug cannot contain spaces or any of / ? # %'
	})
	slug: string

	@IsOptional()
	@IsString()
	@MaxLength(5000)
	description?: string

	@IsOptional()
	@IsString()
	avatarUrl?: string

	@IsOptional()
	@IsString()
	bannerUrl?: string
}

export class UpdateUserDto {
	@IsOptional()
	@IsString()
	@MaxLength(100)
	name?: string

	@IsOptional()
	@IsEmail()
	email?: string

	@IsOptional()
	@IsString()
	@MinLength(6, { message: 'Password cannot be less than 6 characters!' })
	password?: string

	@IsOptional()
	@IsString()
	currentPassword?: string

	@IsOptional()
	@ValidateNested()
	@Type(() => UpdateChannelDto)
	channel?: UpdateChannelDto
}
