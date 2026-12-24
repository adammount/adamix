'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { Toaster } from 'react-hot-toast'

import { InstallPrompt } from './install-prompt'
import { ServiceWorkerRegister } from './service-worker-register'
import { SessionInitializer } from './session-initializer'

export function Providers({ children }: { children: ReactNode }) {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						retry: 1,
						refetchOnWindowFocus: false
					}
				}
			})
	)

	return (
		<QueryClientProvider client={queryClient}>
			{children}
			<SessionInitializer />
			<ServiceWorkerRegister />
			<InstallPrompt />
			<Toaster
				toastOptions={{
					style: {
						backgroundColor: 'var(--color-raised)',
						color: 'var(--color-white)',
						border: '1px solid var(--color-white-15)',
						fontSize: '14px',
						lineHeight: '20px',
						maxWidth: '90vw',
						padding: '12px 16px',
						borderRadius: '12px'
					}
				}}
			/>
		</QueryClientProvider>
	)
}
