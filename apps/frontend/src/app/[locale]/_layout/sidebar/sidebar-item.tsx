import cn from 'clsx'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface BaseProps {
	icon: LucideIcon
	label: string
	isActive?: boolean
}

type Props = BaseProps & ({ href: string } | { onClick: () => void })

export function SidebarItem({ icon: Icon, label, isActive, ...rest }: Props) {
	const className = cn(
		'menuLink transition-base flex w-full items-center gap-[12rem] rounded-[24rem] p-[8rem] text-[16rem] font-medium',
		isActive
			? 'bg-surface-hover text-white backdrop-blur-[8rem]'
			: 'text-white-60 hover-desktop:bg-surface hover-desktop:text-white'
	)

	const content = (
		<>
			<span className='flex size-[24rem] shrink-0 items-center justify-center'>
				<Icon
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</span>
			<span className='menuLabel'>{label}</span>
		</>
	)

	if ('href' in rest)
		return (
			<Link
				href={rest.href}
				title={label}
				aria-current={isActive ? 'page' : undefined}
				className={className}
			>
				{content}
			</Link>
		)

	return (
		<button
			type='button'
			title={label}
			onClick={rest.onClick}
			className={className}
		>
			{content}
		</button>
	)
}
