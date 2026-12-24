import { OptionalAuth } from '@/auth/decorators/auth.decorator'
import { VISIBLE_OWNER } from '@/channel/channel-visibility'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Controller,
	Get,
	HttpCode,
	Param,
	Put,
	Query,
	UseGuards
} from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'
import { VideoQueryDto } from './dto/video-query.dto'
import { RecommendationService } from './recommendation.service'
import type { IViewer } from './video-visibility'
import { VideoService } from './video.service'

@Controller('videos')
export class VideoController {
	constructor(
		private readonly videoService: VideoService,
		private readonly recommendationService: RecommendationService
	) {}

	@Get('by-publicId/:publicId')
	@OptionalAuth()
	byPublicId(
		@Param('publicId') publicId: string,
		@CurrentUser() viewer?: IViewer
	) {
		return this.videoService.byPublicId(publicId, viewer)
	}

	@Get('by-channel/:channelId')
	byChannel(
		@Param('channelId') channelId: string,
		@Query() pagination: PaginationQueryDto
	) {
		return this.videoService.getPublicPage(
			{ channelId, channel: { user: VISIBLE_OWNER } },
			pagination
		)
	}

	@Get()
	getAll(@Query() query: VideoQueryDto) {
		return this.videoService.getPublicPage({}, query)
	}

	@Get('trending')
	getTrending(@Query() pagination: PaginationQueryDto) {
		return this.videoService.getTrending(pagination)
	}

	@Get('explore')
	@OptionalAuth()
	getExplore(
		@Query() pagination: PaginationQueryDto,
		@CurrentUser('id') userId?: string
	) {
		return userId
			? this.recommendationService.getForUser(userId, pagination)
			: this.videoService.getPublicPage({}, pagination)
	}

	@Put('update-views-count/:publicId')
	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	updateViewsCount(@Param('publicId') publicId: string) {
		return this.videoService.updateViewsCount(publicId)
	}
}
