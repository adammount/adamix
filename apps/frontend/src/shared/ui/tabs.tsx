'use client'

import cn from 'clsx'
import type { LucideIcon } from 'lucide-react'

export interface TabItem<T extends string> {
	id: T
	label: string
	icon?: LucideIcon
}

interface Props<T extends string> {
	label: string
	tabs: TabItem<T>[]
	active: T
	onChange: (id: T) => void
}

export function Tabs<T extends string>({ label, tabs, active, onChange }: Props<T>) {
	return (
		<div
			role='group'
			aria-label={label}
			className='flex items-center gap-[8rem] overflow-x-auto p-[4rem] -m-[4rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
		>
			{tabs.map(({ id, label: tabLabel, icon: Icon }) => (
				<button
					key={id}
					type='button'
					onClick={() => onChange(id)}
					aria-pressed={active === id}
					className={cn(
						'transition-base flex h-[28rem] shrink-0 items-center gap-[8rem] rounded-[24rem] border border-white-15 px-[17rem] text-[12rem] font-semibold backdrop-blur-[8rem] md:h-[36rem] md:px-[21rem] md:text-[14rem]',
						active === id
							? 'border-accent/60 bg-accent/15 text-white'
							: 'text-white-60 hover-desktop:bg-surface hover-desktop:text-white'
					)}
				>
					{Icon && (
						<Icon
							className='size-[12rem]'
							aria-hidden='true'
						/>
					)}
					<span>{tabLabel}</span>
				</button>
			))}
		</div>
	)
}
