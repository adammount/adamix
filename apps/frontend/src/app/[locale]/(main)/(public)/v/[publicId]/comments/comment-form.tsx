import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { type ICommentUpdateData, commentService } from '@/entities/comment'
import { useAuth } from '@/entities/session'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface Props {
	videoId: string
	parentId?: string
	onDone?: () => void
}

export function CommentForm({ videoId, parentId, onDone }: Props) {
	'use no memo'
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()

	const queryClient = useQueryClient()
	const { isLoggedIn } = useAuth()

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
		setFocus
	} = useForm<ICommentUpdateData>()

	useEffect(() => {
		if (parentId) setFocus('text')
	}, [parentId, setFocus])

	const { mutate, isPending } = useMutation({
		mutationKey: ['create comment'],
		mutationFn: ({ text }: ICommentUpdateData) =>
			commentService.create({ text, videoId, parentId }),
		async onSuccess() {
			reset()
			await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS(videoId) })
			onDone?.()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('comments.postFailed')))
		}
	})

	const onSubmit: SubmitHandler<ICommentUpdateData> = ({ text }) => {
		mutate({ text: text.trim() })
	}

	if (!isLoggedIn) return null

	const label = parentId ? t('comments.writeReply') : t('comments.add')

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className='flex items-center gap-[12rem] md:gap-[16rem]'
		>
			<input
				{...register('text', { validate: text => !!text?.trim() })}
				aria-label={label}
				placeholder={`${label}...`}
				className='glass-input h-[36rem] min-w-0 flex-1 px-[16rem] text-[12rem] md:h-[44rem] md:px-[20rem] md:text-[14rem]'
				aria-invalid={!!errors.text}
			/>
			<button
				type='submit'
				disabled={isPending}
				className='primary-action shrink-0 px-[16rem] py-[8rem] text-[12rem] md:px-[24rem] md:py-[12rem] md:text-[14rem]'
			>
				{isPending ? t('comments.posting') : parentId ? t('comments.reply') : t('comments.submit')}
			</button>
		</form>
	)
}
