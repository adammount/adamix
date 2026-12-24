import type { PrismaService } from '@/prisma/prisma.service'
import { UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SessionService } from './session.service'

describe('SessionService', () => {
	const jwt = new JwtService({ secret: 'test-secret' })
	const session = {
		create: vi.fn(),
		updateMany: vi.fn(),
		deleteMany: vi.fn()
	}
	const service = new SessionService(jwt, {
		session
	} as unknown as PrismaService)
	const refreshToken = jwt.sign({ id: 'u', sid: 's', type: 'refresh' })

	beforeEach(() => vi.resetAllMocks())

	it('binds both tokens to the created session', async () => {
		session.create.mockResolvedValue({ id: 's' })

		const tokens = await service.create('u')

		expect(jwt.verify(tokens.accessToken)).toMatchObject({
			id: 'u',
			sid: 's',
			type: 'access'
		})
		expect(jwt.verify(tokens.refreshToken)).toMatchObject({
			id: 'u',
			sid: 's',
			type: 'refresh'
		})
	})

	it('keeps the same session on refresh', async () => {
		session.updateMany.mockResolvedValue({ count: 1 })

		const { userId, tokens } = await service.refresh(refreshToken)

		expect(userId).toBe('u')
		expect(jwt.verify(tokens.accessToken)).toMatchObject({ sid: 's' })
	})

	it('does not refresh an ended session', async () => {
		session.updateMany.mockResolvedValue({ count: 0 })

		await expect(service.refresh(refreshToken)).rejects.toThrow(
			UnauthorizedException
		)
	})

	it.each([
		undefined,
		'garbage',
		jwt.sign({ id: 'u', sid: 's', type: 'access' }),
		jwt.sign({ id: 'u', type: 'refresh' })
	])('never touches sessions with an unsuitable token', async token => {
		await expect(service.refresh(token)).rejects.toThrow(UnauthorizedException)
		await service.end(token)

		expect(session.updateMany).not.toHaveBeenCalled()
		expect(session.deleteMany).not.toHaveBeenCalled()
	})

	it('deletes only the current session on logout', async () => {
		await service.end(refreshToken)

		expect(session.deleteMany).toHaveBeenCalledWith({ where: { id: 's' } })
	})
})
