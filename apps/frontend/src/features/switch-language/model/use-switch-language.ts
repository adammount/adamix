import Cookies from 'js-cookie'
import { useLocale } from 'next-intl'

import { useAuth } from '@/entities/session'
import { settingsService } from '@/entities/user'

import { type AppLocale, LOCALE_COOKIE, LOCALE_NAMES, routing } from '@/shared/i18n/routing'

const YEAR_DAYS = 365

export function useSwitchLanguage() {
	const locale = useLocale()
	const { isLoggedIn } = useAuth()

	const nextLocale = routing.locales.find(item => item !== locale) ?? routing.defaultLocale

	const switchLanguage = async (language: AppLocale) => {
		Cookies.set(LOCALE_COOKIE, language, { expires: YEAR_DAYS, sameSite: 'lax' })
		if (isLoggedIn) await settingsService.updateSettings({ language }).catch(() => {})
		window.location.reload()
	}

	return { locale, nextLocale, nextLanguage: LOCALE_NAMES[nextLocale], switchLanguage }
}
