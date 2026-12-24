'use client'

import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import type { IFileResponse } from '@/features/upload-file'

import type { IVideoFormData } from '@/entities/video'

import { PageHeading } from '@/shared/ui/page-heading'

import { CreateVideoForm } from './create-video-form'
import { DragNDropVideo } from './drag-n-drop-video'
import { ProcessingProgress } from './processing-progress'
import { RecentUploads } from './recent-uploads'
import { useProcessingStatus } from './use-processing-status'

const EMPTY_FORM: IVideoFormData = {
	title: '',
	description: '',
	thumbnailUrl: '',
	videoFileName: '',
	tags: [],
	categories: [],
	isPublic: true
}

export function UploadVideoMain() {
	const t = useTranslations()
	const router = useRouter()
	const form = useForm<IVideoFormData>({ mode: 'onChange', defaultValues: EMPTY_FORM })

	const fileName = useWatch({ control: form.control, name: 'videoFileName' })
	const { progress, isReady, isFailed } = useProcessingStatus(fileName)

	useEffect(() => {
		if (isReady) toast.success(t('upload.processed'))
	}, [isReady, t])

	useEffect(() => {
		if (!isFailed) return

		form.reset(EMPTY_FORM)
		toast.error(t('upload.processingFailed'))
	}, [form, isFailed, t])

	const handleUploaded = ({ name, maxResolution, duration }: IFileResponse, title: string) => {
		form.reset({ ...EMPTY_FORM, title, videoFileName: name, maxResolution, duration })
	}

	return (
		<div className='flex min-h-[calc(100dvh-120rem)] items-center justify-center'>
			<section className='glass-strong relative flex w-full max-w-[672rem] flex-col gap-[20rem] overflow-hidden rounded-[24rem] px-[13rem] py-[17rem] md:gap-[32rem] md:overflow-visible md:rounded-[40rem] md:p-[21rem]'>
				<button
					type='button'
					onClick={() => router.back()}
					title={t('common.close')}
					aria-label={t('common.close')}
					className='transition-fast hover-desktop:text-white absolute right-[17rem] top-[17rem] z-[1] text-white-60 md:right-[21rem] md:top-[21rem]'
				>
					<X
						className='size-[20rem]'
						aria-hidden='true'
					/>
				</button>
				<PageHeading className='pr-[32rem] text-[30rem] text-white md:text-[36rem]'>
					{t('common.upload')}
				</PageHeading>

				{fileName ? (
					<>
						{!isReady && <ProcessingProgress progress={progress} />}
						<CreateVideoForm
							form={form}
							isReadyToPublish={isReady}
						/>
					</>
				) : (
					<>
						<DragNDropVideo onUploaded={handleUploaded} />
						<RecentUploads />
					</>
				)}
			</section>
		</div>
	)
}
