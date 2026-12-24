import { useTranslations } from 'next-intl'
import type { Messages } from 'next-intl'
import { useRouter, useSearchParams } from 'next/navigation'

import type { IVideoFilters } from '@/entities/video'

import { usePathname } from '@/shared/i18n/navigation'
import { Select } from '@/shared/ui/select'

type FilterLabel = `filters.${keyof Messages['filters']}`

const FILTERS: {
	name: keyof IVideoFilters
	label: FilterLabel
	options: { label: FilterLabel; value: string }[]
}[] = [
	{
		name: 'sort',
		label: 'filters.sort',
		options: [
			{ label: 'filters.newest', value: '' },
			{ label: 'filters.oldest', value: 'oldest' },
			{ label: 'filters.popular', value: 'popular' }
		]
	},
	{
		name: 'uploaded',
		label: 'filters.uploaded',
		options: [
			{ label: 'filters.anyTime', value: '' },
			{ label: 'filters.day', value: 'day' },
			{ label: 'filters.week', value: 'week' },
			{ label: 'filters.month', value: 'month' },
			{ label: 'filters.year', value: 'year' }
		]
	},
	{
		name: 'duration',
		label: 'filters.duration',
		options: [
			{ label: 'filters.anyDuration', value: '' },
			{ label: 'filters.short', value: 'short' },
			{ label: 'filters.medium', value: 'medium' },
			{ label: 'filters.long', value: 'long' }
		]
	}
]

export function getSearchFilters(searchParams: URLSearchParams): IVideoFilters {
	return Object.fromEntries(
		FILTERS.flatMap(({ name, options }) => {
			const value = searchParams.get(name)
			return value && options.some(option => option.value === value) ? [[name, value]] : []
		})
	)
}

export function SearchFilters() {
	const t = useTranslations()
	const router = useRouter()
	const pathname = usePathname()
	const searchParams = useSearchParams()
	const filters = getSearchFilters(searchParams)

	const handleChange = (name: string, value: string) => {
		const params = new URLSearchParams(searchParams)
		if (value) params.set(name, value)
		else params.delete(name)

		router.replace(`${pathname}?${params}`, { scroll: false })
	}

	return (
		<div className='flex flex-wrap gap-[12rem]'>
			{FILTERS.map(({ name, label, options }) => (
				<Select
					key={name}
					label={t(label)}
					value={filters[name] ?? ''}
					onChange={value => handleChange(name, value)}
					options={options.map(option => ({ ...option, label: t(option.label) }))}
				/>
			))}
		</div>
	)
}
