import { useEffect, useRef, useState } from 'react'

export function useOutside<T extends HTMLElement = HTMLElement>(initialIsShow = false) {
	const [isShow, setIsShow] = useState(initialIsShow)
	const ref = useRef<T>(null)

	useEffect(() => {
		if (!isShow) return

		const handleClickOutside = (event: MouseEvent) => {
			if (!ref.current?.contains(event.target as Node)) setIsShow(false)
		}

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return

			setIsShow(false)
			if (ref.current?.contains(document.activeElement)) {
				ref.current.querySelector<HTMLElement>('[aria-expanded]')?.focus()
			}
		}

		document.addEventListener('click', handleClickOutside, true)
		document.addEventListener('keydown', handleKeyDown)

		return () => {
			document.removeEventListener('click', handleClickOutside, true)
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [isShow])

	return { ref, isShow, setIsShow }
}
