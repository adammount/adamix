import type { ReactNode } from 'react'

interface Props {
	children: ReactNode
	actions: ReactNode
}

export function AdminRow({ children, actions }: Props) {
	return (
		<li className='animate-fade-in glass flex flex-col gap-[12rem] rounded-[20rem] p-[16rem] md:flex-row md:items-center md:justify-between md:rounded-[28rem]'>
			<div className='flex min-w-0 flex-1 flex-col gap-[4rem] text-[12rem] text-white-60'>
				{children}
			</div>
			<div className='flex flex-wrap gap-[8rem]'>{actions}</div>
		</li>
	)
}
