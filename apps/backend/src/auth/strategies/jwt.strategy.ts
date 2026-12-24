import { PrismaService } from '@/prisma/prisma.service'
import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import type { Request } from 'express'
import { Strategy } from 'passport-jwt'
import { ACCESS_TOKEN_COOKIE } from '../auth.constants'
import type { ITokenPayload } from '../auth.interface'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		configService: ConfigService,
		private readonly prisma: PrismaService
	) {
		super({
			jwtFromRequest: (req: Request) =>
				req.cookies?.[ACCESS_TOKEN_COOKIE] ?? null,
			ignoreExpiration: false,
			secretOrKey: configService.getOrThrow<string>('JWT_SECRET')
		})
	}

	async validate({ sid, type }: ITokenPayload) {
		if (type !== 'access' || !sid) {
			throw new UnauthorizedException('Invalid access token')
		}

		const session = await this.prisma.session.findUnique({
			where: { id: sid },
			include: {
				user: { include: { channel: true }, omit: { role: false } }
			}
		})

		return session && session.expiresAt > new Date() ? session.user : null
	}
}
