import { type RefObject, useEffect, useEffectEvent } from 'react'

import { useLockBodyScroll } from './use-lock-body-scroll'

const FOCUSABLE_SELECTOR =
	'a[href], button:not(:disabled), textarea:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])'

export function useDialog(ref: RefObject<HTMLElement | null>, onClose: () => void) {
	const handleClose = useEffectEvent(onClose)

	useLockBodyScroll()

	useEffect(() => {
		const dialog = ref.current
		if (!dialog) return

		const trigger = document.activeElement as HTMLElement | null
		dialog.focus()

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				handleClose()
				return
			}
			if (event.key !== 'Tab') return

			const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
			if (!focusable.length) return

			const first = focusable[0]
			const last = focusable[focusable.length - 1]
			const active = document.activeElement

			if (event.shiftKey && (active === first || active === dialog)) {
				event.preventDefault()
				last.focus()
			} else if (!event.shiftKey && active === last) {
				event.preventDefault()
				first.focus()
			}
		}

		document.addEventListener('keydown', handleKeyDown)

		return () => {
			document.removeEventListener('keydown', handleKeyDown)
			trigger?.focus()
		}
	}, [ref])
}
