import { ChannelModule } from '@/channel/channel.module'
import { MediaModule } from '@/media/media.module'
import { NotificationModule } from '@/notification/notification.module'
import { Module } from '@nestjs/common'
import { CommentController } from './comment/comment.controller'
import { CommentService } from './comment/comment.service'
import { LikeController } from './like/like.controller'
import { LikeService } from './like/like.service'
import { RecommendationService } from './recommendation.service'
import { StudioVideoController } from './studio/studio-video.controller'
import { StudioVideoService } from './studio/studio-video.service'
import { VideoController } from './video.controller'
import { VideoService } from './video.service'

@Module({
	imports: [ChannelModule, MediaModule, NotificationModule],
	controllers: [
		VideoController,
		StudioVideoController,
		CommentController,
		LikeController
	],
	providers: [
		VideoService,
		RecommendationService,
		StudioVideoService,
		CommentService,
		LikeService
	],
	exports: [VideoService]
})
export class VideoModule {}
