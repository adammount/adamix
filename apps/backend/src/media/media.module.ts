import { AuthModule } from '@/auth/auth.module'
import { StorageModule } from '@/storage/storage.module'
import { Module } from '@nestjs/common'
import { ImageService } from './image.service'
import { MediaReconciliationService } from './media-reconciliation.service'
import { MediaCleanupService } from './media-cleanup.service'
import { MediaController } from './media.controller'
import { MediaService } from './media.service'
import { TranscoderService } from './transcoder.service'
import { UploadsController } from './uploads.controller'
import { VideoAccessService } from './video-access.service'
import { VideoProcessingService } from './video-processing.service'

@Module({
	imports: [StorageModule, AuthModule],
	controllers: [MediaController, UploadsController],
	providers: [
		MediaService,
		TranscoderService,
		ImageService,
		VideoProcessingService,
		VideoAccessService,
		MediaCleanupService,
		MediaReconciliationService
	],
	exports: [MediaCleanupService]
})
export class MediaModule {}
