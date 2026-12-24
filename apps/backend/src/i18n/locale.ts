export const LOCALES = ['en', 'ru'] as const

export type Locale = (typeof LOCALES)[number]

const DEFAULT_LOCALE: Locale = 'en'

export function toLocale(value?: string | false | null): Locale {
	return LOCALES.find(locale => locale === value) ?? DEFAULT_LOCALE
}
