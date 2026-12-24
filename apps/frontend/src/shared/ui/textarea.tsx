import { type TextareaHTMLAttributes, useId } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { twMerge } from 'tailwind-merge'

import { FieldError } from './field-error'

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	label: string
	error?: string
	registration?: UseFormRegisterReturn
}

export function Textarea({ label, error, registration, className, ...props }: Props) {
	const errorId = useId()

	return (
		<div className='flex flex-col gap-[8rem]'>
			<label className='flex flex-col gap-[8rem]'>
				<span className='field-label'>{label}</span>
				<textarea
					className={twMerge('glass-input h-auto resize-y py-[12rem] leading-[22rem]', className)}
					aria-invalid={!!error}
					aria-describedby={error ? errorId : undefined}
					{...registration}
					{...props}
				/>
			</label>
			<FieldError
				id={errorId}
				message={error}
			/>
		</div>
	)
}
