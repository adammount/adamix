export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || ''
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4200/api'

export const API_BASE_URL =
	typeof window === 'undefined' && process.env.SERVER_URL
		? `${process.env.SERVER_URL}/api`
		: API_URL

export const SITE_NAME = 'Adamix'
export const THEME_COLOR = '#0e181d'
