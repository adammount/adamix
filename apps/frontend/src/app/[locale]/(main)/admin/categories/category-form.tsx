import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'

import { type ICategory, type ICategoryData, categoryService } from '@/entities/category'

import { Field } from '@/shared/ui/field'

import { ActionButton } from '../action-button'
import { useAdminAction } from '../use-admin-action'

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function CategoryForm({ category }: { category?: ICategory }) {
	'use no memo'

	const t = useTranslations()
	const { run, isPending } = useAdminAction()
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isDirty }
	} = useForm<ICategoryData>({
		defaultValues: { name: category?.name ?? '', slug: category?.slug ?? '' }
	})

	const onSubmit = (data: ICategoryData) => {
		run(
			() => (category ? categoryService.update(category.id, data) : categoryService.create(data)),
			{
				onSuccess: () => reset(category ? data : undefined)
			}
		)
	}

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className='glass flex flex-col gap-[12rem] rounded-[20rem] p-[16rem] md:flex-row md:items-start md:rounded-[28rem]'
		>
			<div className='flex-1'>
				<Field
					label={t('admin.categoryName')}
					registration={register('name', {
						required: t('common.required', { label: t('admin.categoryName') }),
						maxLength: 50
					})}
					error={errors.name?.message}
				/>
			</div>
			<div className='flex-1'>
				<Field
					label={t('admin.categorySlug')}
					registration={register('slug', {
						required: t('common.required', { label: t('admin.categorySlug') }),
						maxLength: 50,
						pattern: { value: SLUG_PATTERN, message: t('admin.slugHint') }
					})}
					error={errors.slug?.message}
				/>
			</div>
			<div className='flex gap-[8rem] md:pt-[28rem]'>
				<button
					type='submit'
					disabled={isPending || !isDirty}
					className='primary-action disabled-state px-[14rem] py-[8rem] text-[12rem]'
				>
					{category ? t('common.save') : t('common.create')}
				</button>
				{category && (
					<ActionButton
						label={t('common.delete')}
						action={() => categoryService.delete(category.id)}
						confirmation={t('admin.deleteCategoryText', { name: category.name })}
					/>
				)}
			</div>
		</form>
	)
}
