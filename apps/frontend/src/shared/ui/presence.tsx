'use client'

import { type ReactNode, createContext, useContext, useEffect, useState } from 'react'

const EXIT_DURATION_MS = 200

const ClosingContext = createContext(false)

export function useIsClosing() {
	return useContext(ClosingContext)
}

export function Presence({ children }: { children: ReactNode }) {
	const isParentClosing = useIsClosing()
	const [rendered, setRendered] = useState(children)
	const isClosing = !children && !!rendered

	if (children && children !== rendered) setRendered(children)

	useEffect(() => {
		if (!isClosing) return

		const timer = setTimeout(() => setRendered(null), EXIT_DURATION_MS)
		return () => clearTimeout(timer)
	}, [isClosing])

	return (
		<ClosingContext value={isParentClosing || isClosing}>{children || rendered}</ClosingContext>
	)
}
