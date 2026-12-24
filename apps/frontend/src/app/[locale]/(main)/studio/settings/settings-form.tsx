'use client'

import { useTranslations } from 'next-intl'

import { Field } from '@/shared/ui/field'
import { PageHeading } from '@/shared/ui/page-heading'
import { Textarea } from '@/shared/ui/textarea'

import { SettingsMediaFields } from './settings-media-fields'
import { useSettings } from './use-settings'

export function SettingsForm() {
	'use no memo'
	const t = useTranslations()

	const {
		form: {
			handleSubmit,
			register,
			control,
			formState: { errors }
		},
		isPending,
		isProfileLoading,
		onSubmit
	} = useSettings()

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>
				{t('studio.channelSettings')}
			</PageHeading>

			{isProfileLoading ? (
				<p className='text-[16rem] text-white-60'>{t('common.loading')}</p>
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className='flex flex-col gap-[24rem] rounded-[24rem] border border-white-15 bg-surface px-[13rem] py-[17rem] backdrop-blur-[16rem] md:rounded-[40rem] md:p-[25rem]'
				>
					<div className='grid grid-cols-1 gap-[24rem] md:grid-cols-2'>
						<div className='flex flex-col gap-[16rem]'>
							<Field
								label={t('studio.slug')}
								type='text'
								placeholder={t('studio.enterSlug')}
								registration={register('channel.slug', {
									required: t('studio.slugRequired'),
									pattern: {
										value: /^[^\s/?#%]+$/,
										message: t('studio.slugInvalid')
									}
								})}
								error={errors.channel?.slug?.message}
							/>

							<Textarea
								label={t('studio.description')}
								rows={4}
								placeholder={t('studio.enterDescription')}
								registration={register('channel.description')}
							/>
						</div>

						<SettingsMediaFields control={control} />
					</div>

					<button
						type='submit'
						disabled={isPending}
						className='primary-action self-start px-[17rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
					>
						{isPending ? t('studio.updating') : t('studio.update')}
					</button>
				</form>
			)}
		</section>
	)
}
