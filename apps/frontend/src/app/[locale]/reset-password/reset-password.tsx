'use client'

import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { AuthCard, SUBMIT_CLASS } from '@/app/[locale]/auth/auth-card'

import { authService } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Field } from '@/shared/ui/field'

interface IResetForm {
	password: string
	confirmPassword: string
}

export function ResetPassword({ token }: { token: string }) {
	'use no memo'
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()

	const router = useRouter()
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<IResetForm>()

	const { mutate: resetPassword, isPending } = useMutation({
		mutationKey: ['reset password'],
		mutationFn: ({ password }: IResetForm) => authService.resetPassword(token, password),
		onSuccess() {
			toast.success(t('auth.passwordChanged'))
			router.replace(PAGE.AUTH)
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('auth.passwordFailed')))
		}
	})

	return (
		<AuthCard title={t('auth.newPassword')}>
			{token ? (
				<form
					onSubmit={handleSubmit(data => resetPassword(data))}
					className='flex flex-col gap-[16rem]'
				>
					<Field
						label={t('auth.newPassword')}
						type='password'
						autoComplete='new-password'
						registration={register('password', {
							required: t('auth.passwordRequired'),
							minLength: { value: 6, message: t('auth.passwordTooShort') }
						})}
						error={errors.password?.message}
						disabled={isPending}
					/>
					<Field
						label={t('auth.confirmation')}
						type='password'
						autoComplete='new-password'
						registration={register('confirmPassword', {
							validate: (value, { password }) => value === password || t('auth.passwordsDiffer')
						})}
						error={errors.confirmPassword?.message}
						disabled={isPending}
					/>
					<button
						type='submit'
						disabled={isPending}
						className={SUBMIT_CLASS}
					>
						{isPending ? t('common.saving') : t('auth.savePassword')}
					</button>
				</form>
			) : (
				<p className='text-center text-[14rem] text-white-60'>{t('auth.linkInvalid')}</p>
			)}
			<Link
				href={PAGE.FORGOT_PASSWORD}
				className='transition-fast text-center text-[14rem] text-accent hover-desktop:opacity-80'
			>
				{t('auth.requestLink')}
			</Link>
		</AuthCard>
	)
}
