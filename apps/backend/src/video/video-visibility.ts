import type { Prisma, UserRole } from '@/generated/prisma'

export const PUBLIC_VIDEO = {
	isPublic: true,
	isBlocked: false,
	channel: { user: { isBlocked: false } }
} satisfies Prisma.VideoWhereInput

export interface IViewer {
	id: string
	role: UserRole
}

export function getWatchableVideo(viewer?: IViewer): Prisma.VideoWhereInput {
	if (!viewer) return PUBLIC_VIDEO
	if (viewer.role === 'ADMIN') return {}

	return { OR: [PUBLIC_VIDEO, { channel: { userId: viewer.id } }] }
}
