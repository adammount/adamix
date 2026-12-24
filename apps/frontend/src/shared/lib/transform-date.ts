import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import relativeDate from 'dayjs/plugin/relativeTime'

import type { AppLocale } from '../i18n/routing'

dayjs.extend(relativeDate)

const FULL_FORMATS: Record<AppLocale, string> = { en: 'MMM D, YYYY', ru: 'D MMM YYYY' }
const SHORT_FORMATS: Record<AppLocale, string> = { en: 'MMM D', ru: 'D MMM' }

export function transformDate(date: string, locale: AppLocale): string {
	return dayjs(date).locale(locale).fromNow()
}

export function transformFullDate(date: string, locale: AppLocale): string {
	return dayjs(date).locale(locale).format(FULL_FORMATS[locale])
}

export function transformShortDate(date: string, locale: AppLocale): string {
	return dayjs(date).locale(locale).format(SHORT_FORMATS[locale])
}

export function getRelativeDay(date: string) {
	if (dayjs().isSame(date, 'day')) return 'today'
	if (dayjs().subtract(1, 'day').isSame(date, 'day')) return 'yesterday'
	return null
}
