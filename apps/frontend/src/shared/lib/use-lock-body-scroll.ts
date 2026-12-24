import { useEffect } from 'react'

let locksCount = 0
let unlock = () => {}

function lock() {
	const { body, documentElement } = document
	const { overflow, paddingRight } = body.style
	const scrollbarWidth = window.innerWidth - documentElement.clientWidth

	body.style.overflow = 'hidden'
	if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`

	unlock = () => {
		body.style.overflow = overflow
		body.style.paddingRight = paddingRight
	}
}

export function useLockBodyScroll() {
	useEffect(() => {
		if (locksCount === 0) lock()
		locksCount += 1

		return () => {
			locksCount -= 1
			if (locksCount === 0) unlock()
		}
	}, [])
}
