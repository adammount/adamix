import { IsIn, IsOptional } from 'class-validator'
import { MEDIA_FOLDERS, type MediaFolder } from '../media.constants'

export class UploadQueryDto {
	@IsOptional()
	@IsIn(MEDIA_FOLDERS)
	folder: MediaFolder = 'videos'
}
