import { Auth } from '@/auth/decorators/auth.decorator'
import {
	Controller,
	Get,
	HttpCode,
	Param,
	Post,
	Query,
	UploadedFile,
	UseInterceptors
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { UploadQueryDto } from './dto/upload-query.dto'
import { MediaService } from './media.service'
import { uploadOptions } from './upload.options'
import { VideoProcessingService } from './video-processing.service'

@Auth()
@Controller('upload-file')
export class MediaController {
	constructor(
		private readonly mediaService: MediaService,
		private readonly processing: VideoProcessingService
	) {}

	@Post()
	@HttpCode(200)
	@UseInterceptors(FileInterceptor('file', uploadOptions))
	upload(
		@UploadedFile() file: Express.Multer.File | undefined,
		@Query() { folder }: UploadQueryDto
	) {
		return this.mediaService.save(file, folder)
	}

	@Get('status/:fileName')
	async getProcessingStatus(@Param('fileName') fileName: string) {
		const status = await this.processing.getStatus(fileName)
		return { fileName, status }
	}
}
