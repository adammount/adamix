import cn from 'clsx'
import { useTranslations } from 'next-intl'

import type { AuthType } from './use-auth-form'

const AUTH_TYPES = [
	{ type: 'login', label: 'auth.login' },
	{ type: 'register', label: 'auth.register' }
] as const

interface Props {
	active: AuthType
	onChange: (type: AuthType) => void
}

export function SwitchAuth({ active, onChange }: Props) {
	const t = useTranslations()
	return (
		<div
			role='group'
			aria-label={t('auth.type')}
			className='flex gap-[8rem] rounded-[24rem] glass p-[4rem]'
		>
			{AUTH_TYPES.map(({ type, label }) => (
				<button
					key={type}
					type='button'
					aria-pressed={active === type}
					onClick={() => onChange(type)}
					className={cn(
						'flex-1 rounded-[20rem] py-[8rem] text-[14rem] font-medium transition-base',
						active === type
							? 'bg-surface-hover text-white'
							: 'text-white-60 hover-desktop:text-white'
					)}
				>
					{t(label)}
				</button>
			))}
		</div>
	)
}
