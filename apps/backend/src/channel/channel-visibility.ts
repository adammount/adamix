import type { Prisma } from '@/generated/prisma'

export const VISIBLE_OWNER = {
	isBlocked: false,
	NOT: { settings: { is: { profileVisibility: false } } }
} satisfies Prisma.UserWhereInput
