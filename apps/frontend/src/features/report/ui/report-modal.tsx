import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { toast } from 'react-hot-toast'

import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Modal } from '@/shared/ui/modal'
import { Textarea } from '@/shared/ui/textarea'

import { type ReportReason, type ReportTarget, reportService } from '../api/report.service'

const REASONS: ReportReason[] = ['SPAM', 'VIOLENCE', 'SEXUAL', 'COPYRIGHT', 'OTHER']
const MAX_LENGTH = 1000

interface Props {
	target: ReportTarget
	onClose: () => void
}

export function ReportModal({ target, onClose }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const [reason, setReason] = useState<ReportReason>('SPAM')
	const [text, setText] = useState('')

	const { mutate: sendReport, isPending } = useMutation({
		mutationKey: ['send report'],
		mutationFn: () => reportService.create(target, { reason, text: text.trim() || undefined }),
		onSuccess() {
			toast.success(t('report.sent'))
			onClose()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('report.failed')))
		}
	})

	return (
		<Modal
			title={t('report.title')}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<fieldset className='flex flex-col gap-[8rem]'>
				<legend className='field-label mb-[8rem]'>{t('report.reason')}</legend>
				{REASONS.map(item => (
					<label
						key={item}
						className='transition-fast hover-desktop:bg-surface-hover has-[:checked]:border-accent has-[:checked]:bg-accent/10 flex cursor-pointer items-center gap-[10rem] rounded-[14rem] border border-white-15 px-[14rem] py-[10rem] text-[14rem] text-white'
					>
						<input
							type='radio'
							name='reason'
							value={item}
							checked={reason === item}
							onChange={() => setReason(item)}
							className='size-[16rem] accent-accent'
						/>
						{t(`report.reasons.${item}`)}
					</label>
				))}
			</fieldset>
			<Textarea
				label={t('report.text')}
				value={text}
				maxLength={MAX_LENGTH}
				rows={3}
				onChange={event => setText(event.target.value)}
			/>
			<button
				type='button'
				onClick={() => sendReport()}
				disabled={isPending}
				className='primary-action disabled-state self-end'
			>
				{isPending ? t('common.sending') : t('common.send')}
			</button>
		</Modal>
	)
}
