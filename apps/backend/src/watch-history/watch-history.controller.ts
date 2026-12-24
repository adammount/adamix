import { Auth } from '@/auth/decorators/auth.decorator'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Param,
	Post,
	Put,
	Query
} from '@nestjs/common'
import { AddToHistoryDto } from './dto/add-to-history.dto'
import { SavePositionDto } from './dto/save-position.dto'
import { WatchHistoryService } from './watch-history.service'

@Auth()
@Controller('watch-history')
export class WatchHistoryController {
	constructor(private readonly watchHistoryService: WatchHistoryService) {}

	@Get()
	getUserHistory(
		@CurrentUser('id') userId: string,
		@Query() pagination: PaginationQueryDto
	) {
		return this.watchHistoryService.getByUserId(userId, pagination)
	}

	@Post()
	@HttpCode(200)
	addToHistory(
		@CurrentUser('id') userId: string,
		@Body() { videoId }: AddToHistoryDto
	) {
		return this.watchHistoryService.addToHistory(userId, videoId)
	}

	@Put(':videoId')
	savePosition(
		@CurrentUser('id') userId: string,
		@Param('videoId') videoId: string,
		@Body() { position }: SavePositionDto
	) {
		return this.watchHistoryService.savePosition(userId, videoId, position)
	}

	@Delete(':videoId')
	removeFromHistory(
		@CurrentUser('id') userId: string,
		@Param('videoId') videoId: string
	) {
		return this.watchHistoryService.removeFromHistory(userId, videoId)
	}

	@Delete()
	@HttpCode(200)
	clearHistory(@CurrentUser('id') userId: string) {
		return this.watchHistoryService.clearHistory(userId)
	}
}
