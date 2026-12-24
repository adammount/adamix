import { Auth, OptionalAuth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Put
} from '@nestjs/common'
import { CreatePlaylistDto } from './dto/create-playlist.dto'
import { ToggleVideoDto } from './dto/toggle-video.dto'
import {
	ReorderPlaylistDto,
	UpdatePlaylistDto
} from './dto/update-playlist.dto'
import { PlaylistService } from './playlist.service'

@Controller('playlists')
export class PlaylistController {
	constructor(private readonly playlistService: PlaylistService) {}

	@Get()
	@Auth()
	getUserPlaylists(@CurrentUser('id') userId: string) {
		return this.playlistService.getUserPlaylists(userId)
	}

	@Get(':playlistId')
	@OptionalAuth()
	getPlaylistById(
		@Param('playlistId') playlistId: string,
		@CurrentUser('id') userId?: string
	) {
		return this.playlistService.getPlaylistById(playlistId, userId)
	}

	@Patch(':playlistId')
	@Auth()
	updatePlaylist(
		@Param('playlistId') playlistId: string,
		@Body() dto: UpdatePlaylistDto,
		@CurrentUser('id') userId: string
	) {
		return this.playlistService.updatePlaylist(playlistId, userId, dto)
	}

	@Put(':playlistId/order')
	@Auth()
	reorderVideos(
		@Param('playlistId') playlistId: string,
		@Body() dto: ReorderPlaylistDto,
		@CurrentUser('id') userId: string
	) {
		return this.playlistService.reorderVideos(playlistId, userId, dto)
	}

	@Delete(':playlistId')
	@Auth()
	deletePlaylist(
		@Param('playlistId') playlistId: string,
		@CurrentUser('id') userId: string
	) {
		return this.playlistService.deletePlaylist(playlistId, userId)
	}

	@Post(':playlistId/toggle-video')
	@Auth()
	toggleVideoInPlaylist(
		@Param('playlistId') playlistId: string,
		@Body() { videoId }: ToggleVideoDto,
		@CurrentUser('id') userId: string
	) {
		return this.playlistService.toggleVideoInPlaylist(
			playlistId,
			videoId,
			userId
		)
	}

	@Post()
	@Auth()
	createPlaylist(
		@Body() dto: CreatePlaylistDto,
		@CurrentUser('id') userId: string
	) {
		return this.playlistService.createPlaylist(userId, dto)
	}
}
