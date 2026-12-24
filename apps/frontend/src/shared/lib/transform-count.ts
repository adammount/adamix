import type { AppLocale } from '../i18n/routing'

const UNITS = [
	{ value: 1_000_000_000, suffix: { en: 'B', ru: ' млрд' } },
	{ value: 1_000_000, suffix: { en: 'M', ru: ' млн' } },
	{ value: 1_000, suffix: { en: 'K', ru: ' тыс.' } }
]

export function transformCount(count: number, locale: AppLocale): string {
	const unit = UNITS.find(({ value }) => count >= value)
	if (!unit) return String(count)

	const value = (count / unit.value).toFixed(1).replace(/\.0$/, '')
	return `${locale === 'ru' ? value.replace('.', ',') : value}${unit.suffix[locale]}`
}
