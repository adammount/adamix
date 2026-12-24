import type { Channel, UserRole } from '@/generated/prisma'
import { createParamDecorator, ExecutionContext } from '@nestjs/common'

interface IRequestUser {
	id: string
	name: string | null
	role: UserRole
	createdAt: Date
	updatedAt: Date
	channel: Channel | null
}

export const CurrentUser = createParamDecorator(
	(field: keyof IRequestUser | undefined, context: ExecutionContext) => {
		const user = context.switchToHttp().getRequest().user as
			IRequestUser | undefined

		return field ? user?.[field] : user
	}
)
