import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { ConfirmModal } from '@/shared/ui/confirm-modal'
import { Presence } from '@/shared/ui/presence'

import { useAdminAction } from './use-admin-action'

interface Props {
	label: string
	action: () => Promise<unknown>
	confirmation?: string
}

export function ActionButton({ label, action, confirmation }: Props) {
	const t = useTranslations()
	const { run, isPending } = useAdminAction()
	const [isConfirming, setIsConfirming] = useState(false)

	return (
		<>
			<button
				type='button'
				disabled={isPending}
				onClick={() => (confirmation ? setIsConfirming(true) : run(action))}
				className='glass-action disabled-state px-[14rem] py-[8rem] text-[12rem]'
			>
				{label}
			</button>

			<Presence>
				{isConfirming && (
					<ConfirmModal
						title={t('admin.confirmTitle')}
						confirmLabel={label}
						isPending={isPending}
						onConfirm={() => run(action, { onSettled: () => setIsConfirming(false) })}
						onClose={() => setIsConfirming(false)}
					>
						{confirmation}
					</ConfirmModal>
				)}
			</Presence>
		</>
	)
}
