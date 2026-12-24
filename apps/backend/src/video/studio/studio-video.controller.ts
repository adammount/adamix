import { Auth } from '@/auth/decorators/auth.decorator'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import type { Channel } from '@/generated/prisma'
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
import { CreateVideoDto, UpdateVideoDto } from '../dto/video.dto'
import { StudioVideoService } from './studio-video.service'

@Auth()
@Controller('studio/videos')
export class StudioVideoController {
	constructor(private readonly studioVideoService: StudioVideoService) {}

	@Get()
	getAll(
		@CurrentUser('channel') channel: Channel | null,
		@Query() pagination: PaginationQueryDto
	) {
		return this.studioVideoService.getAll(channel?.id, pagination)
	}

	@Get(':id')
	byId(
		@CurrentUser('channel') channel: Channel | null,
		@Param('id') id: string
	) {
		return this.studioVideoService.byId(channel?.id, id)
	}

	@Post()
	@HttpCode(200)
	create(@CurrentUser('id') userId: string, @Body() dto: CreateVideoDto) {
		return this.studioVideoService.create(userId, dto)
	}

	@Put(':id')
	@HttpCode(200)
	update(
		@CurrentUser('channel') channel: Channel | null,
		@Param('id') id: string,
		@Body() dto: UpdateVideoDto
	) {
		return this.studioVideoService.update(channel?.id, id, dto)
	}

	@Delete(':id')
	@HttpCode(200)
	delete(
		@CurrentUser('channel') channel: Channel | null,
		@Param('id') id: string
	) {
		return this.studioVideoService.delete(channel?.id, id)
	}
}
