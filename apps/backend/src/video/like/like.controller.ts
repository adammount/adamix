import { Auth, OptionalAuth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import { Controller, Get, HttpCode, Param, Put } from '@nestjs/common'
import { LikeService } from './like.service'

@Controller('videos/:videoId/like')
export class LikeController {
	constructor(private readonly likeService: LikeService) {}

	@Get()
	@OptionalAuth()
	getState(
		@Param('videoId') videoId: string,
		@CurrentUser('id') userId?: string
	) {
		return this.likeService.getState(videoId, userId)
	}

	@Put()
	@HttpCode(200)
	@Auth()
	toggle(@Param('videoId') videoId: string, @CurrentUser('id') userId: string) {
		return this.likeService.toggle(videoId, userId)
	}
}
