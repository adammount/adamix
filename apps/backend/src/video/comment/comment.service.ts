import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { NotificationService } from '@/notification/notification.service'
import { PrismaService } from '@/prisma/prisma.service'
import {
	getPageMeta,
	getPageRange,
	type IPageParams
} from '@/utils/pagination.util'
import {
	ForbiddenException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import { getCommentInclude, toCommentView } from './comment.include'
import { CreateCommentDto, UpdateCommentDto } from './dto/comment.dto'

@Injectable()
export class CommentService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly notifications: NotificationService
	) {}

	async create(userId: string, { text, videoId, parentId }: CreateCommentDto) {
		const video = await this.prisma.video.findFirst({
			where: { id: videoId, ...PUBLIC_VIDEO },
			select: { id: true }
		})
		if (!video) throw new NotFoundException('Video not found')

		const parent = parentId && (await this.getParent(parentId, videoId))
		const comment = await this.prisma.videoComment.create({
			data: {
				text,
				userId,
				videoId,
				...(parent && { parentId: parent.parentId ?? parent.id })
			}
		})
		if (parent && parent.userId !== userId) {
			this.notifications.notifyAboutReply(comment.id, parent.userId)
		}

		return comment
	}

	async update(id: string, userId: string, { text }: UpdateCommentDto) {
		const comment = await this.getComment(id)
		if (comment.userId !== userId) {
			throw new ForbiddenException('You do not own this comment')
		}

		return this.prisma.videoComment.update({ where: { id }, data: { text } })
	}

	async delete(id: string, userId: string) {
		const { userId: authorId, video } = await this.getComment(id)
		if (![authorId, video.channel.userId].includes(userId)) {
			throw new ForbiddenException('You cannot delete this comment')
		}

		await this.prisma.videoComment.delete({ where: { id } })
		return { id }
	}

	async toggleLike(commentId: string, userId: string) {
		await this.getComment(commentId)

		const { count } = await this.prisma.commentLike.deleteMany({
			where: { commentId, userId }
		})
		if (!count) {
			await this.prisma.commentLike.create({ data: { commentId, userId } })
		}

		return {
			isLiked: !count,
			likesCount: await this.prisma.commentLike.count({ where: { commentId } })
		}
	}

	async byVideo(publicId: string, pagination: IPageParams, userId?: string) {
		const author = { isBlocked: false }
		const where = {
			video: { publicId, ...PUBLIC_VIDEO },
			parentId: null,
			user: author
		}
		const include = getCommentInclude(userId)

		const [comments, totalCount] = await Promise.all([
			this.prisma.videoComment.findMany({
				where,
				include: {
					...include,
					replies: {
						where: { user: author },
						include,
						orderBy: [{ createdAt: 'asc' }, { id: 'asc' }]
					}
				},
				orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
				...getPageRange(pagination)
			}),
			this.prisma.videoComment.count({ where })
		])

		return {
			comments: comments.map(({ replies, ...comment }) => ({
				...toCommentView(comment),
				replies: replies.map(toCommentView)
			})),
			...getPageMeta(pagination, totalCount)
		}
	}

	private async getParent(parentId: string, videoId: string) {
		const parent = await this.prisma.videoComment.findFirst({
			where: { id: parentId, videoId },
			select: { id: true, parentId: true, userId: true }
		})
		if (!parent) throw new NotFoundException('Comment not found')

		return parent
	}

	private async getComment(id: string) {
		const comment = await this.prisma.videoComment.findUnique({
			where: { id },
			select: {
				userId: true,
				video: { select: { channel: { select: { userId: true } } } }
			}
		})
		if (!comment) throw new NotFoundException('Comment not found')

		return comment
	}
}
