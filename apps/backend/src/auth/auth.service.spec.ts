import type { ChannelService } from '@/channel/channel.service'
import type { PrismaService } from '@/prisma/prisma.service'
import type { SettingsService } from '@/settings/settings.service'
import { hash } from 'argon2'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthService } from './auth.service'
import type { EmailVerificationService } from './email-verification.service'
import type { SessionService } from './session.service'

const USER = { id: 'user-1', name: 'Test', email: 'user@test.dev' }

describe('AuthService', () => {
	const create = vi.fn()
	const update = vi.fn()
	const user = { findUnique: vi.fn() }

	const service = new AuthService(
		{ create } as unknown as SessionService,
		{} as ChannelService,
		{} as EmailVerificationService,
		{ update } as unknown as SettingsService,
		{ user } as unknown as PrismaService
	)

	beforeEach(() => vi.resetAllMocks())

	it('never returns the password hash on login', async () => {
		user.findUnique.mockResolvedValue({
			...USER,
			password: await hash('secret')
		})

		const session = await service.login(
			{
				email: USER.email,
				password: 'secret'
			},
			'ru'
		)

		expect(session.user).toEqual(USER)
		expect(update).toHaveBeenCalledWith(USER.id, { language: 'ru' })
	})

	it('does not let a blocked user in', async () => {
		user.findUnique.mockResolvedValue({
			...USER,
			isBlocked: true,
			password: await hash('secret')
		})

		await expect(
			service.login({ email: USER.email, password: 'secret' }, 'en')
		).rejects.toThrow('Account is blocked')
		expect(create).not.toHaveBeenCalled()
	})

	it('answers the same way to a wrong email and a wrong password', async () => {
		user.findUnique.mockResolvedValueOnce(null)
		user.findUnique.mockResolvedValueOnce({
			...USER,
			password: await hash('secret')
		})
		const dto = { email: USER.email, password: 'wrong' }

		await expect(service.login(dto, 'en')).rejects.toThrow(
			'Email or password invalid'
		)
		await expect(service.login(dto, 'en')).rejects.toThrow(
			'Email or password invalid'
		)
	})
})
