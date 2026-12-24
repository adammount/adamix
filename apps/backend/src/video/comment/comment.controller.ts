import { Auth, OptionalAuth } from '@/auth/decorators/auth.decorator'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Query,
	UseGuards
} from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'
import { CommentService } from './comment.service'
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto'

@Controller('comments')
export class CommentController {
	constructor(private readonly commentService: CommentService) {}

	@Post()
	@UseGuards(ThrottlerGuard)
	@Auth()
	create(@Body() dto: CreateCommentDto, @CurrentUser('id') userId: string) {
		return this.commentService.create(userId, dto)
	}

	@Put(':id')
	@Auth()
	update(
		@Param('id') id: string,
		@Body() dto: UpdateCommentDto,
		@CurrentUser('id') userId: string
	) {
		return this.commentService.update(id, userId, dto)
	}

	@Delete(':id')
	@Auth()
	delete(@Param('id') id: string, @CurrentUser('id') userId: string) {
		return this.commentService.delete(id, userId)
	}

	@Put(':id/like')
	@Auth()
	toggleLike(@Param('id') id: string, @CurrentUser('id') userId: string) {
		return this.commentService.toggleLike(id, userId)
	}

	@Get('by-video/:publicId')
	@OptionalAuth()
	byVideo(
		@Param('publicId') publicId: string,
		@Query() pagination: PaginationQueryDto,
		@CurrentUser('id') userId?: string
	) {
		return this.commentService.byVideo(publicId, pagination, userId)
	}
}
