import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { VISIBLE_OWNER } from '@/channel/channel-visibility'
import type { Prisma } from '@/generated/prisma'
import { PrismaService } from '@/prisma/prisma.service'
import { NEWEST_FIRST, VIDEO_CARD_INCLUDE } from '@/video/video.include'
import { Injectable, NotFoundException } from '@nestjs/common'
import { CreatePlaylistDto } from './dto/create-playlist.dto'
import {
	ReorderPlaylistDto,
	UpdatePlaylistDto
} from './dto/update-playlist.dto'
import { sortByOrder } from './video-order.util'
import { PLAYLIST_PREVIEW_INCLUDE } from './playlist.include'

@Injectable()
export class PlaylistService {
	constructor(private readonly prisma: PrismaService) {}

	async getPlaylistById(playlistId: string, viewerId?: string) {
		const playlist = await this.prisma.playlist.findFirst({
			where: {
				id: playlistId,
				OR: [
					{ isPublic: true, user: VISIBLE_OWNER },
					...(viewerId ? [{ userId: viewerId }] : [])
				]
			},
			include: {
				user: { include: { channel: true } },
				videos: {
					where: PUBLIC_VIDEO,
					orderBy: NEWEST_FIRST,
					include: VIDEO_CARD_INCLUDE
				}
			}
		})
		if (!playlist) throw new NotFoundException('Playlist not found')

		const otherPlaylists = await this.prisma.playlist.findMany({
			where: {
				userId: playlist.userId,
				id: { not: playlistId },
				...(playlist.userId !== viewerId && { isPublic: true })
			},
			include: PLAYLIST_PREVIEW_INCLUDE,
			orderBy: { createdAt: 'desc' }
		})

		return {
			...playlist,
			videos: sortByOrder(playlist.videos, playlist.videoOrder),
			viewsCount: playlist.videos.reduce(
				(sum, video) => sum + video.viewsCount,
				0
			),
			otherPlaylists
		}
	}

	async getUserPlaylists(userId: string) {
		return this.prisma.playlist.findMany({
			where: { userId },
			orderBy: { createdAt: 'desc' },
			include: { videos: { select: { id: true, thumbnailUrl: true } } }
		})
	}

	async updatePlaylist(id: string, userId: string, dto: UpdatePlaylistDto) {
		return this.updateOwned(id, userId, dto)
	}

	async reorderVideos(
		id: string,
		userId: string,
		{ videoIds }: ReorderPlaylistDto
	) {
		return this.updateOwned(id, userId, { videoOrder: videoIds })
	}

	async deletePlaylist(id: string, userId: string) {
		const { count } = await this.prisma.playlist.deleteMany({
			where: { id, userId }
		})
		if (!count) throw new NotFoundException('Playlist not found')

		return { id }
	}

	async toggleVideoInPlaylist(
		playlistId: string,
		videoId: string,
		userId: string
	) {
		const [playlist, video] = await Promise.all([
			this.prisma.playlist.findFirst({
				where: { id: playlistId, userId },
				select: { videos: { where: { id: videoId }, select: { id: true } } }
			}),
			this.prisma.video.findUnique({
				where: { id: videoId },
				select: { id: true }
			})
		])
		if (!playlist) throw new NotFoundException('Playlist not found')
		if (!video) throw new NotFoundException('Video not found')

		const isInPlaylist = !playlist.videos.length

		await this.prisma.playlist.update({
			where: { id: playlistId },
			data: {
				videos: isInPlaylist
					? { connect: { id: videoId } }
					: { disconnect: { id: videoId } }
			}
		})

		return { isInPlaylist }
	}

	async createPlaylist(
		userId: string,
		{ title, isPublic, videoPublicId }: CreatePlaylistDto
	) {
		if (videoPublicId) {
			const video = await this.prisma.video.findUnique({
				where: { publicId: videoPublicId },
				select: { id: true }
			})
			if (!video) throw new NotFoundException('Video not found')
		}

		return this.prisma.playlist.create({
			data: {
				title,
				isPublic,
				userId,
				...(videoPublicId && {
					videos: { connect: { publicId: videoPublicId } }
				})
			}
		})
	}

	private async updateOwned(
		id: string,
		userId: string,
		data: Prisma.PlaylistUpdateManyMutationInput
	) {
		const { count } = await this.prisma.playlist.updateMany({
			where: { id, userId },
			data
		})
		if (!count) throw new NotFoundException('Playlist not found')

		return { id }
	}
}
