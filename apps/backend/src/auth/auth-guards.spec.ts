import type { PrismaService } from '@/prisma/prisma.service'
import {
	type ExecutionContext,
	ForbiddenException,
	UnauthorizedException
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { describe, expect, it, vi } from 'vitest'
import { AdminGuard } from './guards/admin.guard'
import { OptionalJwtAuthGuard } from './guards/optional-jwt.guard'
import { OriginGuard } from './guards/origin.guard'
import { JwtStrategy } from './strategies/jwt.strategy'

const createContext = (request: object) =>
	({
		switchToHttp: () => ({ getRequest: () => request })
	}) as unknown as ExecutionContext

describe('JwtStrategy', () => {
	const findUnique = vi.fn()
	const strategy = new JwtStrategy(
		new ConfigService({ JWT_SECRET: 'test-secret' }),
		{ session: { findUnique } } as unknown as PrismaService
	)
	const user = { id: 'user-1' }
	const payload = { id: 'user-1', sid: 'session-1', type: 'access' } as const

	it('returns the user of an active session', async () => {
		findUnique.mockResolvedValue({
			user,
			expiresAt: new Date(Date.now() + 1000)
		})

		await expect(strategy.validate(payload)).resolves.toEqual(user)
	})

	it.each([null, { user, expiresAt: new Date(0) }])(
		'does not authorize an ended session: %o',
		async session => {
			findUnique.mockResolvedValue(session)

			await expect(strategy.validate(payload)).resolves.toBeNull()
		}
	)

	it.each([
		{ ...payload, type: 'refresh' as const },
		{ ...payload, sid: undefined as unknown as string }
	])('rejects an unsuitable token: %o', async token => {
		await expect(strategy.validate(token)).rejects.toThrow(
			UnauthorizedException
		)
	})
})

describe('OptionalJwtAuthGuard', () => {
	const guard = new OptionalJwtAuthGuard()

	it('lets anonymous visitors through', () => {
		const context = createContext({ cookies: {} })
		expect(guard.handleRequest(null, false, null, context)).toBeUndefined()
	})

	it('asks to refresh when only the refresh token is left', () => {
		const context = createContext({ cookies: { refreshToken: 'token' } })
		expect(() => guard.handleRequest(null, false, null, context)).toThrow(
			UnauthorizedException
		)
	})
})

describe('AdminGuard', () => {
	const guard = new AdminGuard()

	it('lets only administrators in', () => {
		expect(guard.canActivate(createContext({ user: { role: 'ADMIN' } }))).toBe(
			true
		)
		for (const user of [{ role: 'USER' }, undefined]) {
			expect(() => guard.canActivate(createContext({ user }))).toThrow(
				ForbiddenException
			)
		}
	})
})

describe('OriginGuard', () => {
	const guard = new OriginGuard(
		new ConfigService({ CLIENT_URL: 'https://site.dev' })
	)

	it.each([
		{ origin: 'https://site.dev' },
		{ referer: 'https://site.dev/studio' }
	])('accepts the site itself: %o', headers => {
		expect(guard.canActivate(createContext({ headers }))).toBe(true)
	})

	it.each([
		{},
		{ origin: 'https://evil.dev' },
		{ referer: 'https://site.dev.evil.dev/' },
		{ referer: 'not a url' }
	])('rejects foreign requests: %o', headers => {
		expect(() => guard.canActivate(createContext({ headers }))).toThrow(
			ForbiddenException
		)
	})
})
