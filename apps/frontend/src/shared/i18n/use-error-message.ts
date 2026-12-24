import { type Messages, useLocale, useTranslations } from 'next-intl'

import { getServerMessage } from '../lib/get-server-message'

import { routing } from './routing'

type ServerError = keyof Messages['serverErrors']

export function useErrorMessage() {
	const t = useTranslations()
	const locale = useLocale()

	return (error: unknown, fallback = t('errors.unknown')) => {
		const message = getServerMessage(error)
		if (!message) return fallback

		const key = `serverErrors.${message as ServerError}` as const
		if (!message.includes('.') && t.has(key)) return t(key)

		return locale === routing.defaultLocale ? message : fallback
	}
}
