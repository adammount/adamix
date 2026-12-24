import cn from 'clsx'
import type { InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
	label: string
}

export function SettingsField({ label, className, ...props }: Props) {
	return (
		<input
			aria-label={label}
			className={cn(
				'glass-input h-[36rem] w-[160rem] max-w-full px-[16rem] text-[12rem] text-white-60 focus:text-white md:h-[44rem] md:w-[256rem] md:px-[20rem] md:text-[14rem]',
				className
			)}
			{...props}
		/>
	)
}
