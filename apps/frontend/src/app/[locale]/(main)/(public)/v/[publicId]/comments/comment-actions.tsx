import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { type IComment, commentService } from '@/entities/comment'
import { useAuth } from '@/entities/session'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface Props {
	comment: IComment
	videoOwnerId?: string
	onEdit: () => void
}

const ACTION_CLASS =
	'disabled-state flex shrink-0 items-center gap-[6rem] self-start rounded-[12rem] px-[10rem] py-[6rem] text-[12rem] leading-[16rem] font-semibold uppercase tracking-[0.45rem] text-white-60 transition-fast'

export function CommentActions({ comment, videoOwnerId, onEdit }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const { user } = useAuth()

	const { mutate: deleteComment, isPending } = useMutation({
		mutationKey: ['delete comment'],
		mutationFn: () => commentService.delete(comment.id),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS(comment.videoId) }),
		onError(error) {
			toast.error(getErrorMessage(error, t('comments.deleteFailed')))
		}
	})

	const isAuthor = user?.id === comment.user.id
	const isVideoOwner = !!user && user.id === videoOwnerId

	if (!isAuthor && !isVideoOwner) return null

	return (
		<div className='flex shrink-0 items-center gap-[4rem] self-start'>
			{isAuthor && (
				<button
					type='button'
					className={`${ACTION_CLASS} not-disabled:hover-desktop:bg-surface not-disabled:hover-desktop:text-white`}
					onClick={onEdit}
				>
					<Pencil
						className='size-[12rem]'
						aria-hidden='true'
					/>
					<span className='sr-only md:not-sr-only'>{t('common.edit')}</span>
				</button>
			)}
			<button
				type='button'
				className={`${ACTION_CLASS} not-disabled:hover-desktop:bg-surface not-disabled:hover-desktop:text-danger`}
				disabled={isPending}
				onClick={() => deleteComment()}
			>
				<Trash2
					className='size-[12rem]'
					aria-hidden='true'
				/>
				<span className='sr-only md:not-sr-only'>
					{isPending ? t('common.deleting') : t('common.delete')}
				</span>
			</button>
		</div>
	)
}
