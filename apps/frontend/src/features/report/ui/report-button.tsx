import { Flag } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { useAuth } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { Presence } from '@/shared/ui/presence'

import type { ReportTarget } from '../api/report.service'

import { ReportModal } from './report-modal'

interface Props {
	target: ReportTarget
	label: string
	className?: string
}

export function ReportButton({ target, label, className }: Props) {
	const router = useRouter()
	const { isLoggedIn } = useAuth()
	const [isOpen, setIsOpen] = useState(false)

	return (
		<>
			<button
				type='button'
				onClick={() => (isLoggedIn ? setIsOpen(true) : router.push(PAGE.AUTH))}
				title={label}
				aria-label={label}
				className={className}
			>
				<Flag
					className='size-[14rem]'
					aria-hidden='true'
				/>
			</button>

			<Presence>
				{isOpen && (
					<ReportModal
						target={target}
						onClose={() => setIsOpen(false)}
					/>
				)}
			</Presence>
		</>
	)
}
