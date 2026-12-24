import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { Request } from 'express'

@Injectable()
export class OriginGuard implements CanActivate {
	constructor(private readonly configService: ConfigService) {}

	canActivate(context: ExecutionContext): boolean {
		const { origin, referer } = context
			.switchToHttp()
			.getRequest<Request>().headers
		const allowedOrigin =
			this.configService.get('CLIENT_URL') || 'http://localhost:3000'
		const source =
			origin ??
			(referer && URL.canParse(referer) ? new URL(referer).origin : undefined)

		if (source !== allowedOrigin) {
			throw new ForbiddenException('Invalid request origin')
		}

		return true
	}
}
