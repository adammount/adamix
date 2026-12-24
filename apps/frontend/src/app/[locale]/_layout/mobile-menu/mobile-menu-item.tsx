import cn from 'clsx'
import type { LucideIcon } from 'lucide-react'
import Link from 'next/link'

interface Props {
	icon: LucideIcon
	label: string
	href?: string
	isActive?: boolean
	onClick: () => void
}

export function MobileMenuItem({ icon: Icon, label, href, isActive, onClick }: Props) {
	const className = cn('menu-row', isActive && 'border-white-60 text-white')

	const content = (
		<>
			<span className='flex size-[24rem] shrink-0 items-center justify-center'>
				<Icon
					className='size-[16rem]'
					aria-hidden='true'
				/>
			</span>
			<span>{label}</span>
		</>
	)

	if (href)
		return (
			<Link
				href={href}
				onClick={onClick}
				aria-current={isActive ? 'page' : undefined}
				className={className}
			>
				{content}
			</Link>
		)

	return (
		<button
			type='button'
			onClick={onClick}
			className={className}
		>
			{content}
		</button>
	)
}
