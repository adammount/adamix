import { PrismaService } from '@/prisma/prisma.service'
import { Injectable, NotFoundException } from '@nestjs/common'

@Injectable()
export class LikeService {
	constructor(private readonly prisma: PrismaService) {}

	async getState(videoId: string, userId?: string) {
		const [likesCount, ownLikesCount] = await Promise.all([
			this.prisma.videoLike.count({ where: { videoId } }),
			userId ? this.prisma.videoLike.count({ where: { videoId, userId } }) : 0
		])

		return { likesCount, isLiked: ownLikesCount > 0 }
	}

	async toggle(videoId: string, userId: string) {
		const video = await this.prisma.video.findUnique({
			where: { id: videoId },
			select: { id: true }
		})
		if (!video) throw new NotFoundException('Video not found')

		const { count } = await this.prisma.videoLike.deleteMany({
			where: { videoId, userId }
		})
		if (!count) {
			await this.prisma.videoLike.create({ data: { videoId, userId } })
		}

		return this.getState(videoId, userId)
	}
}
