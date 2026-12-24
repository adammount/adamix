'use client'

import { CircleAlert } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { Presence } from '@/shared/ui/presence'

import { FeedbackModal } from '../feedback-modal'

import { SidebarItem } from './sidebar-item'

export function FeedbackButton() {
	const t = useTranslations()
	const [isOpen, setIsOpen] = useState(false)

	return (
		<>
			<SidebarItem
				icon={CircleAlert}
				label={t('layout.feedback')}
				onClick={() => setIsOpen(true)}
			/>

			<Presence>{isOpen && <FeedbackModal onClose={() => setIsOpen(false)} />}</Presence>
		</>
	)
}
