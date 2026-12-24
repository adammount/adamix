import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'

import { Modal } from './modal'

interface Props {
	title: string
	children: ReactNode
	confirmLabel: string
	isPending: boolean
	onConfirm: () => void
	onClose: () => void
}

export function ConfirmModal({
	title,
	children,
	confirmLabel,
	isPending,
	onConfirm,
	onClose
}: Props) {
	const t = useTranslations()
	return (
		<Modal
			title={title}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<p className='break-words text-[14rem] text-white-60'>{children}</p>
			<div className='flex justify-end gap-[12rem]'>
				<button
					type='button'
					onClick={onClose}
					className='glass-action'
				>
					{t('common.cancel')}
				</button>
				<button
					type='button'
					onClick={onConfirm}
					disabled={isPending}
					className='danger-action'
				>
					{isPending ? t('common.wait') : confirmLabel}
				</button>
			</div>
		</Modal>
	)
}
