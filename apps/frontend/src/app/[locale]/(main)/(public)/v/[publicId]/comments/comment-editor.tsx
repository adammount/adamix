import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'

import { type IComment, commentService } from '@/entities/comment'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface Props {
	comment: IComment
	onClose: () => void
}

export function CommentEditor({ comment, onClose }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const queryClient = useQueryClient()
	const [text, setText] = useState(comment.text)
	const textareaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		const textarea = textareaRef.current
		textarea?.focus()
		textarea?.setSelectionRange(textarea.value.length, textarea.value.length)
	}, [])

	const { mutate: updateComment, isPending } = useMutation({
		mutationKey: ['update comment', comment.id],
		mutationFn: (newText: string) => commentService.update(comment.id, { text: newText }),
		async onSuccess() {
			await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.COMMENTS(comment.videoId) })
			onClose()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('comments.updateFailed')))
		}
	})

	const saveEdit = () => {
		if (isPending) return

		const newText = text.trim()

		if (!newText || newText === comment.text) onClose()
		else updateComment(newText)
	}

	const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
		if (event.key === 'Enter' && !event.shiftKey) {
			event.preventDefault()
			saveEdit()
		} else if (event.key === 'Escape') {
			event.preventDefault()
			onClose()
		}
	}

	return (
		<div className='flex flex-col gap-[4rem]'>
			<textarea
				ref={textareaRef}
				value={text}
				onChange={event => setText(event.target.value)}
				onKeyDown={handleKeyDown}
				onBlur={saveEdit}
				rows={2}
				readOnly={isPending}
				aria-label={t('comments.edit')}
				className='glass-input h-auto resize-none py-[10rem] text-[12rem] leading-[18rem]'
			/>
			<span className='text-[12rem] leading-[16rem] text-white-60'>
				{isPending ? t('common.saving') : t('comments.editHint')}
			</span>
		</div>
	)
}
