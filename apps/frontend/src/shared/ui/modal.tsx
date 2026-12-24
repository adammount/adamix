'use client'

import cn from 'clsx'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type ReactNode, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

import { useDialog } from '../lib/use-dialog'

import { useIsClosing } from './presence'

interface Props {
	title: string
	onClose: () => void
	children: ReactNode
	className?: string
}

export function Modal({ title, onClose, children, className }: Props) {
	const t = useTranslations()
	const titleId = useId()
	const isClosing = useIsClosing()
	const dialogRef = useRef<HTMLDivElement>(null)

	useDialog(dialogRef, onClose)

	return createPortal(
		<div
			role='presentation'
			onClick={event => {
				if (event.target === event.currentTarget) onClose()
			}}
			data-closing={isClosing}
			className='overlay fixed inset-0 z-[100] flex items-center justify-center bg-black-60 p-[20rem]'
		>
			<div
				ref={dialogRef}
				role='dialog'
				aria-modal='true'
				aria-labelledby={titleId}
				tabIndex={-1}
				className={cn(
					'dialog glass-strong relative flex max-h-[90dvh] flex-col gap-[20rem] overflow-y-auto rounded-[24rem] px-[13rem] py-[17rem] outline-none md:gap-[32rem] md:rounded-[40rem] md:p-[21rem]',
					className
				)}
			>
				<button
					type='button'
					onClick={onClose}
					title={t('common.close')}
					aria-label={t('common.closeDialog')}
					className='transition-fast hover-desktop:text-white absolute right-[17rem] top-[17rem] text-white-60 md:right-[21rem] md:top-[21rem]'
				>
					<X
						className='size-[20rem]'
						aria-hidden='true'
					/>
				</button>
				<h2
					id={titleId}
					className='pr-[32rem] font-heading text-[30rem] font-semibold leading-[normal] text-white md:text-[36rem] md:font-medium md:leading-[40rem]'
				>
					{title}
				</h2>
				{children}
			</div>
		</div>,
		document.body
	)
}
