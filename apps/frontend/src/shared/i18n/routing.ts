import { defineRouting } from 'next-intl/routing'

const YEAR_SECONDS = 365 * 24 * 60 * 60

export const LOCALE_COOKIE = 'NEXT_LOCALE'

export const routing = defineRouting({
	locales: ['en', 'ru'],
	defaultLocale: 'en',
	localePrefix: 'never',
	localeCookie: { name: LOCALE_COOKIE, maxAge: YEAR_SECONDS }
})

export type AppLocale = (typeof routing.locales)[number]

export const LOCALE_NAMES: Record<AppLocale, string> = { en: 'English', ru: 'Русский' }
