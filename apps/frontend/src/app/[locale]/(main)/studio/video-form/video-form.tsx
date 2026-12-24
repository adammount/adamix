import { useTranslations } from 'next-intl'
import { Controller, type UseFormReturn, useFormState } from 'react-hook-form'

import { UploadField } from '@/features/upload-file'

import type { IVideoFormData } from '@/entities/video'

import { Field } from '@/shared/ui/field'
import { Switch } from '@/shared/ui/switch'
import { TagsField } from '@/shared/ui/tags-field'
import { Textarea } from '@/shared/ui/textarea'

import { CategoriesField } from './categories-field'
import { UploadSkeleton } from './upload-skeleton'
import { VideoFormRightSide } from './video-form-right-side'

interface Props {
	isPending?: boolean
	form: UseFormReturn<IVideoFormData>
}

export function VideoForm({ form: { control, register }, isPending }: Props) {
	'use no memo'
	const t = useTranslations()

	const { errors } = useFormState({ control })

	return (
		<div className='grid grid-cols-1 gap-[24rem] md:grid-cols-[2.5fr_1fr]'>
			{isPending ? (
				<UploadSkeleton />
			) : (
				<>
					<div className='flex flex-col gap-[16rem]'>
						<Field
							label={t('upload.title')}
							type='text'
							registration={register('title', { required: t('upload.titleRequired') })}
							error={errors.title?.message}
							placeholder={t('upload.enterTitle')}
						/>

						<Controller
							control={control}
							name='description'
							rules={{ required: t('upload.descriptionRequired') }}
							render={({ field: { onChange, value }, fieldState: { error } }) => (
								<Textarea
									label={t('studio.description')}
									value={value ?? ''}
									onChange={onChange}
									error={error?.message}
									placeholder={t('upload.enterDescription')}
									rows={7}
								/>
							)}
						/>

						<Controller
							control={control}
							name='thumbnailUrl'
							rules={{ required: t('upload.thumbnailRequired') }}
							render={({ field: { onChange, value }, fieldState: { error } }) => (
								<UploadField
									label={t('upload.thumbnail')}
									onChange={onChange}
									value={value}
									error={error?.message}
									folder='thumbnails'
									sizePreview={[151, 82]}
								/>
							)}
						/>

						<Controller
							control={control}
							name='tags'
							render={({ field: { onChange, value }, fieldState: { error } }) => (
								<TagsField
									label={t('upload.tags')}
									onTagsChange={onChange}
									tags={value ?? []}
									error={error?.message}
								/>
							)}
						/>

						<Controller
							control={control}
							name='categories'
							render={({ field: { onChange, value } }) => (
								<CategoriesField
									value={value ?? []}
									onChange={onChange}
								/>
							)}
						/>

						<Controller
							control={control}
							name='isPublic'
							render={({ field: { onChange, value } }) => (
								<div className='flex items-center justify-between gap-[12rem]'>
									<span className='field-label'>
										{value ? t('upload.publicHint') : t('upload.privateHint')}
									</span>
									<Switch
										label={t('upload.publicVideo')}
										checked={value ?? true}
										onChange={onChange}
									/>
								</div>
							)}
						/>
					</div>

					<VideoFormRightSide control={control} />
				</>
			)}
		</div>
	)
}
