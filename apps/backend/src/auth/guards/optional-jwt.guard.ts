import {
	ExecutionContext,
	Injectable,
	UnauthorizedException
} from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { REFRESH_TOKEN_COOKIE } from '../auth.constants'

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
	handleRequest<TUser>(
		err: unknown,
		user: TUser | false,
		_info: unknown,
		context: ExecutionContext
	): TUser | undefined {
		if (err) throw err
		if (user) return user

		const request = context.switchToHttp().getRequest<Request>()
		if (request.cookies?.[REFRESH_TOKEN_COOKIE]) {
			throw new UnauthorizedException('Access token expired')
		}

		return undefined
	}
}
