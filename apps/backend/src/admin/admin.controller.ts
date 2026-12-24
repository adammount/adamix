import { AdminAuth } from '@/auth/decorators/auth.decorator'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Query
} from '@nestjs/common'
import { AdminUserService } from './admin-user.service'
import { UpdateAdminUserDto, UpdateAdminVideoDto } from './dto/admin.dto'
import { ModerationService } from './moderation.service'

@AdminAuth()
@Controller('admin')
export class AdminController {
	constructor(
		private readonly adminUsers: AdminUserService,
		private readonly moderation: ModerationService
	) {}

	@Get('overview')
	getOverview() {
		return this.moderation.getOverview()
	}

	@Get('users')
	getUsers(@Query() query: PaginationQueryDto) {
		return this.adminUsers.getAll(query)
	}

	@Patch('users/:id')
	updateUser(
		@Param('id') id: string,
		@CurrentUser('id') adminId: string,
		@Body() dto: UpdateAdminUserDto
	) {
		return this.adminUsers.update(id, adminId, dto)
	}

	@Get('videos')
	getVideos(@Query() query: PaginationQueryDto) {
		return this.moderation.getVideos(query)
	}

	@Patch('videos/:id')
	updateVideo(
		@Param('id') id: string,
		@Body() { isBlocked }: UpdateAdminVideoDto
	) {
		return this.moderation.setVideoBlocked(id, isBlocked)
	}

	@Delete('videos/:id')
	deleteVideo(@Param('id') id: string) {
		return this.moderation.deleteVideo(id)
	}

	@Delete('comments/:id')
	deleteComment(@Param('id') id: string) {
		return this.moderation.deleteComment(id)
	}

	@Get('reports')
	getReports(@Query() query: PaginationQueryDto) {
		return this.moderation.getReports(query)
	}

	@Delete('reports/:id')
	dismissReport(@Param('id') id: string) {
		return this.moderation.dismissReport(id)
	}

	@Get('feedback')
	getFeedback(@Query() query: PaginationQueryDto) {
		return this.moderation.getFeedback(query)
	}

	@Delete('feedback/:id')
	deleteFeedback(@Param('id') id: string) {
		return this.moderation.deleteFeedback(id)
	}
}
