import { jwtVerify } from 'jose'

export async function verifyAccessToken(token: string) {
	const secret = process.env.JWT_SECRET
	if (!secret) return false

	try {
		const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
		return payload.type === 'access'
	} catch {
		return false
	}
}
