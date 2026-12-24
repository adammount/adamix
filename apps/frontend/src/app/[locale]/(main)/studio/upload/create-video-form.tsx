import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { type SubmitHandler, type UseFormReturn } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { VideoForm } from '@/app/[locale]/(main)/studio/video-form/video-form'

import { studioVideoService } from '@/entities/video'
import type { IVideoFormData } from '@/entities/video'

import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface Props {
	form: UseFormReturn<IVideoFormData>
	isReadyToPublish: boolean
}

export function CreateVideoForm({ form, isReadyToPublish }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()

	const { mutate, isPending } = useMutation({
		mutationKey: ['create a video'],
		mutationFn: (data: IVideoFormData) => studioVideoService.create(data),
		onSuccess() {
			toast.success(t('upload.published'))
			router.push(STUDIO_PAGE.HOME)
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('upload.publishFailed')))
		}
	})

	const onSubmit: SubmitHandler<IVideoFormData> = data => mutate(data)

	return (
		<form
			onSubmit={form.handleSubmit(onSubmit)}
			className='flex flex-col gap-[24rem]'
		>
			<VideoForm form={form} />
			<button
				type='submit'
				disabled={!isReadyToPublish || isPending}
				className='primary-action self-end px-[17rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
			>
				{isPending
					? t('common.saving')
					: isReadyToPublish
						? t('common.save')
						: t('upload.waitProcessing')}
			</button>
		</form>
	)
}
