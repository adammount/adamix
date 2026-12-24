import { createParamDecorator, type ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'
import { LOCALES, toLocale } from './locale'

export const RequestLocale = createParamDecorator(
	(_data: unknown, context: ExecutionContext) =>
		toLocale(
			context
				.switchToHttp()
				.getRequest<Request>()
				.acceptsLanguages(...LOCALES)
		)
)
