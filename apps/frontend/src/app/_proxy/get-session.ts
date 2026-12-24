import type { NextRequest } from 'next/server'

import { API_BASE_URL, SITE_URL } from '@/shared/config/site'

import { verifyAccessToken } from './verify-access-token'

const ACCESS_TOKEN_COOKIE = 'accessToken'
const REFRESH_TOKEN_COOKIE = 'refreshToken'

interface ISession {
	isAuthorized: boolean
	setCookies: string[]
}

export async function getSession(request: NextRequest): Promise<ISession> {
	const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value
	if (accessToken && (await verifyAccessToken(accessToken))) {
		return { isAuthorized: true, setCookies: [] }
	}

	const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value
	if (!refreshToken) return { isAuthorized: false, setCookies: [] }

	return refreshSession(refreshToken)
}

async function refreshSession(refreshToken: string): Promise<ISession> {
	try {
		const response = await fetch(`${API_BASE_URL}/auth/access-token`, {
			method: 'POST',
			headers: {
				Cookie: `${REFRESH_TOKEN_COOKIE}=${refreshToken}`,
				Origin: process.env.CLIENT_URL || SITE_URL
			},
			cache: 'no-store'
		})

		return { isAuthorized: response.ok, setCookies: response.headers.getSetCookie() }
	} catch {
		return { isAuthorized: false, setCookies: [] }
	}
}
