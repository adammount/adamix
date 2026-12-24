'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { VideoForm } from '@/app/[locale]/(main)/studio/video-form/video-form'

import { type IVideoFormData, studioVideoService } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { STUDIO_PAGE } from '@/shared/config/studio-page'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { stripHtmlWithBreak } from '@/shared/lib/strip-html'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeading } from '@/shared/ui/page-heading'

export function EditVideoForm({ id }: { id: string }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const queryClient = useQueryClient()
	const form = useForm<IVideoFormData>({ mode: 'onChange' })

	const { data: video, isError } = useQuery({
		queryKey: QUERY_KEYS.STUDIO_VIDEO(id),
		queryFn: () => studioVideoService.byId(id)
	})

	useEffect(() => {
		if (!video) return

		form.reset({
			title: video.title,
			description: stripHtmlWithBreak(video.description),
			maxResolution: video.maxResolution,
			thumbnailUrl: video.thumbnailUrl,
			tags: video.tags.map(tag => tag.name),
			categories: video.categories.map(({ slug }) => slug),
			isPublic: video.isPublic,
			videoFileName: video.videoFileName
		})
	}, [form, video])

	const { mutate, isPending } = useMutation({
		mutationKey: ['edit a video'],
		mutationFn: (data: IVideoFormData) => studioVideoService.update(id, data),
		onSuccess() {
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STUDIO_VIDEO_LIST })
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STUDIO_VIDEO(id) })
			toast.success(t('studio.updated'))
			router.push(STUDIO_PAGE.HOME)
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('studio.updateFailed')))
		}
	})

	const onSubmit: SubmitHandler<IVideoFormData> = data => {
		if (!video) return

		const isDescriptionChanged = data.description !== stripHtmlWithBreak(video.description)
		mutate({ ...data, description: isDescriptionChanged ? data.description : video.description })
	}

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>
				{t('studio.editVideoTitle')}
			</PageHeading>

			{isError && !video ? (
				<EmptyState title={t('studio.notFound')} />
			) : (
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className='flex flex-col gap-[24rem]'
				>
					<VideoForm
						form={form}
						isPending={!video || isPending}
					/>
					<button
						type='submit'
						disabled={!video || isPending}
						className='primary-action self-end px-[17rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
					>
						{isPending ? t('studio.updating') : t('studio.update')}
					</button>
				</form>
			)}
		</section>
	)
}
