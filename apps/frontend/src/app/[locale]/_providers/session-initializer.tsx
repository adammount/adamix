'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useLocale } from 'next-intl'
import { useEffect } from 'react'

import { authService, endSession } from '@/entities/session'

import { setApiLocale, setSessionExpiredHandler } from '@/shared/api/axios'

export function SessionInitializer() {
	const locale = useLocale()
	const queryClient = useQueryClient()

	useEffect(() => setApiLocale(locale), [locale])

	useEffect(() => {
		setSessionExpiredHandler(() => {
			endSession()
			queryClient.clear()
		})

		authService.initializeAuth()

		return () => setSessionExpiredHandler(() => {})
	}, [queryClient])

	return null
}
