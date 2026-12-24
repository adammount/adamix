import { Eye, EyeOff } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type InputHTMLAttributes, useId, useState } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { twMerge } from 'tailwind-merge'

import { FieldError } from './field-error'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
	label: string
	error?: string
	registration: UseFormRegisterReturn
}

export function Field({ label, error, registration, className, type, ...props }: Props) {
	const t = useTranslations()
	const inputId = useId()
	const errorId = useId()
	const [isPasswordVisible, setIsPasswordVisible] = useState(false)

	const isPassword = type === 'password'
	const ToggleIcon = isPasswordVisible ? EyeOff : Eye

	return (
		<div className='flex flex-col gap-[8rem]'>
			<label
				htmlFor={inputId}
				className='field-label'
			>
				{label}
			</label>
			<div className='relative'>
				<input
					id={inputId}
					type={isPassword && isPasswordVisible ? 'text' : type}
					className={twMerge('glass-input', isPassword && 'pr-[48rem]', className)}
					aria-invalid={!!error}
					aria-describedby={error ? errorId : undefined}
					{...registration}
					{...props}
				/>
				{isPassword && (
					<button
						type='button'
						onClick={() => setIsPasswordVisible(!isPasswordVisible)}
						aria-label={isPasswordVisible ? t('auth.hidePassword') : t('auth.showPassword')}
						className='transition-fast absolute inset-y-0 right-0 flex w-[44rem] items-center justify-center rounded-[14rem] text-white-60 hover-desktop:text-white'
					>
						<ToggleIcon
							className='size-[16rem]'
							aria-hidden='true'
						/>
					</button>
				)}
			</div>
			<FieldError
				id={errorId}
				message={error}
			/>
		</div>
	)
}
