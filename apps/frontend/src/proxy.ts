import createLocaleProxy from 'next-intl/middleware'
import { type NextRequest, NextResponse } from 'next/server'

import { PAGE } from '@/shared/config/public-page'
import { SESSION_HINT_COOKIE, SESSION_HINT_DAYS } from '@/shared/config/session-hint'
import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { routing } from '@/shared/i18n/routing'

import { getSession } from './app/_proxy/get-session'

const PROTECTED_PATTERN = /^\/(studio|my|admin|auth)(\/|$)/

const handleLocale = createLocaleProxy(routing)

export async function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl
	if (!PROTECTED_PATTERN.test(pathname)) return handleLocale(request)

	const { isAuthorized, setCookies } = await getSession(request)

	const isAuthPage = pathname.startsWith(PAGE.AUTH)
	const isAllowed = isAuthPage ? !isAuthorized : isAuthorized

	const response = isAllowed
		? handleLocale(request)
		: NextResponse.redirect(new URL(isAuthPage ? STUDIO_PAGE.HOME : PAGE.AUTH, request.url))

	if (isAuthorized && !request.cookies.has(SESSION_HINT_COOKIE)) {
		response.cookies.set(SESSION_HINT_COOKIE, '1', {
			maxAge: SESSION_HINT_DAYS * 24 * 60 * 60,
			sameSite: 'lax'
		})
	}

	setCookies.forEach(cookie => response.headers.append('Set-Cookie', cookie))

	return response
}

export const config = {
	matcher: [
		'/((?!(?:api|uploads|images|fonts|_next)/|sw\\.js|manifest\\.json|robots\\.txt|sitemap\\.xml|favicon\\.ico).*)'
	]
}
