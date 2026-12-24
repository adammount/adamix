import { type Messages, useLocale, useTranslations } from 'next-intl'

import { transformCount } from '../lib/transform-count'
import {
	getRelativeDay,
	transformDate,
	transformFullDate,
	transformShortDate
} from '../lib/transform-date'

const ROUNDED_COUNT = 1000

export function useFormat() {
	const locale = useLocale()
	const t = useTranslations()

	return {
		number: (value: number) => transformCount(value, locale),
		count: (unit: keyof Messages['counts'], value: number) =>
			t(`counts.${unit}`, {
				value: transformCount(value, locale),
				count: Math.min(value, ROUNDED_COUNT)
			}),
		relativeDate: (date: string) => transformDate(date, locale),
		fullDate: (date: string) => transformFullDate(date, locale),
		shortDate: (date: string) => transformShortDate(date, locale),
		day(date: string) {
			const relativeDay = getRelativeDay(date)
			return relativeDay ? t(`dates.${relativeDay}`) : transformFullDate(date, locale)
		}
	}
}
