import { OmitType, PartialType } from '@nestjs/mapped-types'
import { ArrayMaxSize, IsArray, IsString } from 'class-validator'
import { CreatePlaylistDto } from './create-playlist.dto'

export class UpdatePlaylistDto extends PartialType(
	OmitType(CreatePlaylistDto, ['videoPublicId'])
) {}

export class ReorderPlaylistDto {
	@IsArray()
	@ArrayMaxSize(1000)
	@IsString({ each: true })
	videoIds: string[]
}
