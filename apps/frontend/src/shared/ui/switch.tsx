import cn from 'clsx'

interface Props {
	label: string
	checked: boolean
	onChange: (checked: boolean) => void
	disabled?: boolean
}

export function Switch({ label, checked, onChange, disabled }: Props) {
	return (
		<button
			type='button'
			role='switch'
			aria-label={label}
			aria-checked={checked}
			disabled={disabled}
			onClick={() => onChange(!checked)}
			className={cn(
				'group transition-fast flex w-[40rem] shrink-0 items-center rounded-full p-[2.5rem]',
				checked ? 'bg-accent' : 'bg-white-25',
				disabled && 'cursor-not-allowed opacity-50'
			)}
		>
			<span
				className={cn(
					'size-[16rem] rounded-full transition-base',
					checked ? 'translate-x-[19rem] bg-bg' : 'bg-white-60'
				)}
			/>
		</button>
	)
}
