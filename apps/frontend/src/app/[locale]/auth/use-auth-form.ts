import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useRef, useTransition } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import type { SubmitHandler, UseFormReset } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import type { IAuthData, IAuthForm } from '@/entities/session'
import { authService } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { useErrorMessage } from '@/shared/i18n/use-error-message'

export type AuthType = 'login' | 'register'

export function useAuthForm(type: AuthType, reset: UseFormReset<IAuthForm>) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const router = useRouter()
	const queryClient = useQueryClient()

	const [isPending, startTransition] = useTransition()

	const recaptchaRef = useRef<ReCAPTCHA>(null)

	const { mutateAsync, isPending: isAuthPending } = useMutation({
		mutationKey: [type],
		mutationFn: ({ recaptchaToken, ...data }: IAuthData & { recaptchaToken?: string | null }) =>
			authService.main(type, data, recaptchaToken),
		onSettled() {
			recaptchaRef.current?.reset()
		}
	})

	const onSubmit: SubmitHandler<IAuthForm> = ({ email, password }) => {
		const token = recaptchaRef.current?.getValue()

		const isDev = process.env.NODE_ENV !== 'production'

		if (!token && !isDev) {
			toast.error(t('errors.captcha'), {
				id: 'recaptcha'
			})
			return
		}

		toast.promise(
			mutateAsync({
				email,
				password,
				recaptchaToken: token
			}),
			{
				loading: t('common.loading'),
				success() {
					queryClient.clear()

					startTransition(() => {
						reset()
						router.replace(PAGE.HOME)
						router.refresh()
					})

					return type === 'login' ? t('auth.loggedIn') : t('auth.accountCreated')
				},
				error: (error: unknown) => getErrorMessage(error)
			}
		)
	}

	const isLoading = isPending || isAuthPending

	return {
		onSubmit,
		recaptchaRef,
		isLoading
	}
}
