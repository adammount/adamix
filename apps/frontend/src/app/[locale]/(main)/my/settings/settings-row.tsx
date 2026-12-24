import type { LucideIcon } from 'lucide-react'
import { type ReactNode } from 'react'

interface Props {
	icon?: LucideIcon
	label: string
	children: ReactNode
}

export function SettingsRow({ icon: Icon, label, children }: Props) {
	return (
		<div className='flex min-h-[36rem] items-center justify-between gap-[12rem]'>
			<div className='flex min-w-0 items-center gap-[12rem]'>
				{Icon && (
					<span className='flex size-[16rem] shrink-0 items-center justify-center text-white'>
						<Icon
							className='size-[16rem]'
							aria-hidden='true'
						/>
					</span>
				)}
				<span className='min-w-0 break-words text-[14rem] text-white'>{label}</span>
			</div>
			{children}
		</div>
	)
}
