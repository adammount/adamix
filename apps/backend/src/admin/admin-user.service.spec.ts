import type { PrismaService } from '@/prisma/prisma.service'
import { ConfigService } from '@nestjs/config'
import { describe, expect, it, vi } from 'vitest'
import { AdminUserService } from './admin-user.service'

function createService(env = {}) {
	const user = {
		findUnique: vi.fn().mockResolvedValue({ channel: { id: 'channel' } }),
		update: vi.fn(),
		updateMany: vi.fn().mockResolvedValue({ count: 1 })
	}
	const service = new AdminUserService(
		{ user } as unknown as PrismaService,
		new ConfigService(env)
	)

	return { service, user }
}

describe('AdminUserService', () => {
	it('grants the role only to confirmed emails from the config', async () => {
		const { service, user } = createService({ ADMIN_EMAILS: 'a@b.c, d@e.f' })

		await service.onApplicationBootstrap()

		expect(user.updateMany.mock.calls[0][0].where).toEqual({
			email: { in: ['a@b.c', 'd@e.f'] },
			verificationToken: null,
			role: 'USER'
		})
	})

	it('grants nothing without the config', async () => {
		const { service, user } = createService()

		await service.onApplicationBootstrap()

		expect(user.updateMany).not.toHaveBeenCalled()
	})

	it('ends the sessions of a blocked user', async () => {
		const { service, user } = createService()

		await service.update('user', 'admin', { isBlocked: true })

		expect(user.update.mock.calls[0][0].data).toMatchObject({
			isBlocked: true,
			sessions: { deleteMany: {} }
		})
	})

	it.each([{ isBlocked: true }, { role: 'USER' as const }])(
		'does not let an administrator lock themselves out: %o',
		async dto => {
			const { service, user } = createService()

			await expect(service.update('admin', 'admin', dto)).rejects.toThrow(
				'You cannot restrict your own account'
			)
			expect(user.update).not.toHaveBeenCalled()
		}
	)
})
