import type { Prisma } from '@/generated/prisma'

export function getCommentInclude(userId?: string) {
	return {
		user: { include: { channel: true } },
		_count: { select: { likes: true } },
		likes: { where: { userId: userId ?? '' }, select: { id: true } }
	} satisfies Prisma.VideoCommentInclude
}

interface ILikedComment {
	likes: { id: string }[]
	_count: { likes: number }
}

export function toCommentView<T extends ILikedComment>({
	likes,
	_count,
	...comment
}: T) {
	return { ...comment, likesCount: _count.likes, isLiked: likes.length > 0 }
}
