import { useQuery } from '@tanstack/react-query'
import cn from 'clsx'
import { useTranslations } from 'next-intl'

import { categoryService } from '@/entities/category'

import { QUERY_KEYS } from '@/shared/config/query-keys'

interface Props {
	value: string[]
	onChange: (slugs: string[]) => void
}

export function CategoriesField({ value, onChange }: Props) {
	const t = useTranslations()
	const { data: categories = [] } = useQuery({
		queryKey: QUERY_KEYS.CATEGORIES,
		queryFn: () => categoryService.getAll()
	})

	const handleToggle = (slug: string) => {
		onChange(value.includes(slug) ? value.filter(item => item !== slug) : [...value, slug])
	}

	if (!categories.length) return null

	return (
		<fieldset className='flex flex-col gap-[8rem]'>
			<legend className='field-label mb-[8rem]'>{t('catalog.categories')}</legend>
			<div className='flex flex-wrap gap-[8rem]'>
				{categories.map(({ slug, name }) => {
					const isSelected = value.includes(slug)

					return (
						<button
							key={slug}
							type='button'
							aria-pressed={isSelected}
							onClick={() => handleToggle(slug)}
							className={cn(
								'transition-base rounded-[16rem] border px-[14rem] py-[8rem] text-[12rem]',
								isSelected
									? 'border-accent bg-accent/15 text-white'
									: 'border-white-15 bg-surface text-white-60 hover-desktop:text-white'
							)}
						>
							{name}
						</button>
					)
				})}
			</div>
		</fieldset>
	)
}
