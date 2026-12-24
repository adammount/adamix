import { PrismaService } from '@/prisma/prisma.service'
import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { Injectable, NotFoundException } from '@nestjs/common'
import type { CreateReportDto } from './dto/create-report.dto'

@Injectable()
export class ReportService {
	constructor(private readonly prisma: PrismaService) {}

	async create(
		userId: string,
		{ reason, text, videoId, commentId }: CreateReportDto
	) {
		const target = commentId ? { commentId } : { videoId }
		const targetsCount = commentId
			? await this.prisma.videoComment.count({
					where: { id: commentId, video: PUBLIC_VIDEO }
				})
			: await this.prisma.video.count({
					where: { id: videoId, ...PUBLIC_VIDEO }
				})
		if (!targetsCount) throw new NotFoundException('Nothing to report')

		await this.prisma.report.createMany({
			data: { userId, reason, text, ...target },
			skipDuplicates: true
		})
		return true
	}
}
