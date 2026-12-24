import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRef } from 'react'
import type ReCAPTCHA from 'react-google-recaptcha'
import { type SubmitHandler, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { authService } from '@/entities/session'

import { useErrorMessage } from '@/shared/i18n/use-error-message'

interface IForgotForm {
	email: string
}

export function useForgotPassword() {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const recaptchaRef = useRef<ReCAPTCHA>(null)
	const form = useForm<IForgotForm>()

	const {
		mutate: requestReset,
		isPending,
		isSuccess
	} = useMutation({
		mutationKey: ['forgot password'],
		mutationFn: ({ email, recaptchaToken }: IForgotForm & { recaptchaToken?: string | null }) =>
			authService.forgotPassword(email, recaptchaToken),
		onError(error) {
			toast.error(getErrorMessage(error))
		},
		onSettled() {
			recaptchaRef.current?.reset()
		}
	})

	const onSubmit: SubmitHandler<IForgotForm> = ({ email }) => {
		const recaptchaToken = recaptchaRef.current?.getValue()

		if (process.env.NODE_ENV === 'production' && !recaptchaToken) {
			toast.error(t('errors.captcha'), { id: 'recaptcha' })
			return
		}

		requestReset({ email, recaptchaToken })
	}

	return { form, onSubmit, recaptchaRef, isPending, isSuccess }
}
