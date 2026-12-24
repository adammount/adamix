'use client'

import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'

import { categoryService } from '@/entities/category'

import { QUERY_KEYS } from '@/shared/config/query-keys'

import { CategoryForm } from './category-form'

export function AdminCategories() {
	const t = useTranslations()
	const { data: categories = [] } = useQuery({
		queryKey: QUERY_KEYS.CATEGORIES,
		queryFn: () => categoryService.getAll()
	})

	return (
		<div className='flex flex-col gap-[16rem]'>
			<ul className='flex flex-col gap-[12rem]'>
				{categories.map(category => (
					<li key={category.id}>
						<CategoryForm category={category} />
					</li>
				))}
			</ul>
			<h2 className='font-heading text-[20rem] text-white'>{t('admin.addCategory')}</h2>
			<CategoryForm />
		</div>
	)
}
