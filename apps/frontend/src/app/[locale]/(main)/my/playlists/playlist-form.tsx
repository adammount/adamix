import { useTranslations } from 'next-intl'
import { type SubmitHandler, type UseFormReturn, useFormState } from 'react-hook-form'

import type { IPlaylistData } from '@/entities/playlist'

import { Field } from '@/shared/ui/field'

interface Props {
	form: UseFormReturn<IPlaylistData>
	onSubmit: SubmitHandler<IPlaylistData>
	isPending: boolean
	submitLabel: string
	hasVideoField?: boolean
}

export function PlaylistForm({
	form: { control, register, handleSubmit },
	onSubmit,
	isPending,
	submitLabel,
	hasVideoField
}: Props) {
	'use no memo'
	const t = useTranslations()

	const { errors } = useFormState({ control })

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className='flex flex-col gap-[16rem]'
		>
			<Field
				label={t('upload.title')}
				type='text'
				maxLength={150}
				registration={register('title', {
					validate: value => !!value?.trim() || t('upload.titleRequired')
				})}
				error={errors.title?.message}
				placeholder={t('playlists.enterTitle')}
			/>
			{hasVideoField && (
				<Field
					label={t('playlists.videoId')}
					type='text'
					registration={register('videoPublicId', {
						validate: value => !value || value.length === 10 || t('playlists.videoIdLength')
					})}
					error={errors.videoPublicId?.message}
					placeholder={t('playlists.enterVideoId')}
				/>
			)}
			<label className='flex cursor-pointer items-center gap-[8rem] text-[14rem] text-white-60'>
				<input
					type='checkbox'
					{...register('isPublic')}
					className='size-[16rem] accent-accent'
				/>
				{t('playlists.public')}
			</label>
			<button
				type='submit'
				disabled={isPending}
				className='primary-action mt-[8rem] px-[17rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
			>
				{isPending ? t('common.saving') : submitLabel}
			</button>
		</form>
	)
}
