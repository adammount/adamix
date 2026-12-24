import { PrismaService } from '@/prisma/prisma.service'
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import {
	ACCESS_TOKEN_TTL_SECONDS,
	REFRESH_TOKEN_TTL_SECONDS
} from './auth.constants'
import type { IAuthTokens, ITokenPayload } from './auth.interface'

@Injectable()
export class SessionService {
	constructor(
		private readonly jwt: JwtService,
		private readonly prisma: PrismaService
	) {}

	async create(userId: string): Promise<IAuthTokens> {
		await this.prisma.session.deleteMany({
			where: { userId, expiresAt: { lte: new Date() } }
		})
		const { id } = await this.prisma.session.create({
			data: { userId, expiresAt: this.getExpirationDate() },
			select: { id: true }
		})

		return this.issueTokens(userId, id)
	}

	async refresh(refreshToken?: string) {
		const payload = await this.verifyRefreshToken(refreshToken)
		if (!payload) throw new UnauthorizedException('Invalid refresh token')

		const { id: userId, sid } = payload
		const { count } = await this.prisma.session.updateMany({
			where: { id: sid, userId, expiresAt: { gt: new Date() } },
			data: { expiresAt: this.getExpirationDate() }
		})
		if (!count) throw new UnauthorizedException('Session has ended')

		return { userId, tokens: this.issueTokens(userId, sid) }
	}

	async findUser(refreshToken?: string) {
		const payload = await this.verifyRefreshToken(refreshToken)
		if (!payload) return null

		const session = await this.prisma.session.findFirst({
			where: { id: payload.sid, expiresAt: { gt: new Date() } },
			select: { user: { select: { id: true, role: true } } }
		})
		return session?.user ?? null
	}

	async end(refreshToken?: string) {
		const payload = await this.verifyRefreshToken(refreshToken)
		if (!payload) return

		await this.prisma.session.deleteMany({ where: { id: payload.sid } })
	}

	private async verifyRefreshToken(token?: string) {
		if (!token) return null

		const payload = await this.jwt
			.verifyAsync<ITokenPayload>(token)
			.catch(() => null)

		return payload?.type === 'refresh' && payload.sid ? payload : null
	}

	private getExpirationDate() {
		return new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000)
	}

	private issueTokens(id: string, sid: string): IAuthTokens {
		return {
			accessToken: this.jwt.sign(
				{ id, sid, type: 'access' },
				{ expiresIn: ACCESS_TOKEN_TTL_SECONDS }
			),
			refreshToken: this.jwt.sign(
				{ id, sid, type: 'refresh' },
				{ expiresIn: REFRESH_TOKEN_TTL_SECONDS }
			)
		}
	}
}
