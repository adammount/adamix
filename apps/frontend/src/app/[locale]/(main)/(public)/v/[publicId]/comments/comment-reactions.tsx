import { useMutation, useQueryClient } from '@tanstack/react-query'
import cn from 'clsx'
import { Heart, Reply } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

import { ReportButton } from '@/features/report'

import { type IComment, commentService } from '@/entities/comment'
import { useAuth } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface Props {
	comment: IComment
	isReplying: boolean
	onReply: () => void
}

const BUTTON_CLASS =
	'disabled-state transition-fast flex items-center gap-[6rem] rounded-[8rem] py-[4rem] text-[12rem] leading-[16rem] text-white-60 not-disabled:hover-desktop:text-white'

export function CommentReactions({ comment, isReplying, onReply }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const queryClient = useQueryClient()
	const { user, isLoggedIn } = useAuth()

	const { mutate: toggleLike, isPending } = useMutation({
		mutationKey: ['like comment', comment.id],
		mutationFn: () => commentService.toggleLike(comment.id),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS(comment.videoId) }),
		onError(error) {
			toast.error(getErrorMessage(error, t('comments.likeFailed')))
		}
	})

	const requireAuth = (action: () => void) => () => {
		if (isLoggedIn) action()
		else router.push(PAGE.AUTH)
	}

	return (
		<div className='flex items-center gap-[16rem]'>
			<button
				type='button'
				onClick={requireAuth(toggleLike)}
				disabled={isPending}
				aria-pressed={comment.isLiked}
				aria-label={t('comments.likeWithCount', { count: comment.likesCount })}
				className={BUTTON_CLASS}
			>
				<Heart
					className={cn('size-[12rem]', comment.isLiked && 'fill-danger text-danger')}
					aria-hidden='true'
				/>
				{comment.likesCount}
			</button>
			<button
				type='button'
				onClick={requireAuth(onReply)}
				aria-expanded={isReplying}
				className={BUTTON_CLASS}
			>
				<Reply
					className='size-[12rem]'
					aria-hidden='true'
				/>
				{t('comments.reply')}
			</button>
			{user?.id !== comment.user.id && (
				<ReportButton
					target={{ commentId: comment.id }}
					label={t('report.comment', { name: comment.user.name || t('common.anonymous') })}
					className={BUTTON_CLASS}
				/>
			)}
		</div>
	)
}
