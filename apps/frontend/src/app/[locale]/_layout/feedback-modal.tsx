'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { feedbackService } from '@/shared/api/feedback.service'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Modal } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'

const MAX_LENGTH = 5000

export function FeedbackModal({ onClose }: { onClose: () => void }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const [text, setText] = useState('')

	const { mutate: sendFeedback, isPending } = useMutation({
		mutationKey: ['send feedback'],
		mutationFn: () => feedbackService.send(text.trim()),
		onSuccess() {
			toast.success(t('layout.feedbackSent'))
			onClose()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('layout.feedbackFailed')))
		}
	})

	return (
		<Modal
			title={t('layout.sendFeedback')}
			onClose={onClose}
			className='w-[672rem] max-w-full'
		>
			<Textarea
				label={t('layout.feedback')}
				value={text}
				maxLength={MAX_LENGTH}
				rows={7}
				onChange={event => setText(event.target.value)}
				placeholder={t('layout.feedbackPlaceholder')}
			/>

			<button
				type='button'
				onClick={() => sendFeedback()}
				disabled={!text.trim() || isPending}
				className='primary-action self-end'
			>
				{isPending ? t('common.sending') : t('common.send')}
			</button>
		</Modal>
	)
}
