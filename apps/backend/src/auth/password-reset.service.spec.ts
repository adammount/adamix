import type { EmailService } from '@/email/email.service'
import type { PrismaService } from '@/prisma/prisma.service'
import { BadRequestException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createHash } from 'crypto'
import { describe, expect, it, vi } from 'vitest'
import { PasswordResetService } from './password-reset.service'

function createService({
	user = null as { id: string } | null,
	count = 1
} = {}) {
	const passwordReset = {
		upsert: vi.fn(),
		findUnique: vi.fn().mockResolvedValue({ userId: 'user' }),
		deleteMany: vi.fn().mockResolvedValue({ count })
	}
	const users = {
		findUnique: vi.fn().mockResolvedValue(user),
		update: vi.fn()
	}
	const sendPasswordReset = vi.fn().mockResolvedValue(undefined)
	const service = new PasswordResetService(
		{ user: users, passwordReset } as unknown as PrismaService,
		{ sendPasswordReset } as unknown as EmailService,
		new ConfigService({ DEMO_EMAIL_DOMAIN: 'test.com' })
	)

	return { service, passwordReset, users, sendPasswordReset }
}

describe('PasswordResetService', () => {
	it('stores only a hash of the emailed token', async () => {
		const { service, passwordReset, sendPasswordReset } = createService({
			user: { id: 'user' }
		})

		await service.request('a@b.c')

		const token = sendPasswordReset.mock.calls[0][1].split('token=')[1]
		expect(passwordReset.upsert.mock.calls[0][0].create.tokenHash).toBe(
			createHash('sha256').update(token).digest('hex')
		)
	})

	it('sends nothing for unknown and demo emails', async () => {
		const unknown = createService()
		await unknown.service.request('a@b.c')
		expect(unknown.sendPasswordReset).not.toHaveBeenCalled()

		const demo = createService({ user: { id: 'user' } })
		await demo.service.request('demo@test.com')
		expect(demo.sendPasswordReset).not.toHaveBeenCalled()
	})

	it('changes the password and ends all sessions', async () => {
		const { service, users } = createService()

		await service.reset({ token: 'token', password: 'secret1' })

		expect(users.update.mock.calls[0][0].data.sessions).toEqual({
			deleteMany: {}
		})
	})

	it('rejects an expired or used token', async () => {
		const { service, users } = createService({ count: 0 })

		await expect(
			service.reset({ token: 'token', password: 'secret1' })
		).rejects.toThrow(BadRequestException)
		expect(users.update).not.toHaveBeenCalled()
	})
})
