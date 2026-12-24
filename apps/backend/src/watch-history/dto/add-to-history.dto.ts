import { IsNotEmpty, IsString } from 'class-validator'

export class AddToHistoryDto {
	@IsString()
	@IsNotEmpty()
	videoId: string
}
