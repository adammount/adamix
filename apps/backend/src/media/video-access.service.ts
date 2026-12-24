import { SessionService } from '@/auth/session.service'
import { PrismaService } from '@/prisma/prisma.service'
import { getWatchableVideo, PUBLIC_VIDEO } from '@/video/video-visibility'
import { Injectable } from '@nestjs/common'

@Injectable()
export class VideoAccessService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly sessions: SessionService
	) {}

	async canWatch(videoFileName: string, refreshToken?: string) {
		const isPublic = await this.prisma.video.count({
			where: { videoFileName, ...PUBLIC_VIDEO }
		})
		if (isPublic) return true

		const viewer = await this.sessions.findUser(refreshToken)
		if (!viewer) return false

		const watchable = await this.prisma.video.count({
			where: { videoFileName, ...getWatchableVideo(viewer) }
		})
		return watchable > 0
	}
}
