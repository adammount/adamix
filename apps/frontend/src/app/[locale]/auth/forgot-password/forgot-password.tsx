'use client'

import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import Link from 'next/link'

import { PAGE } from '@/shared/config/public-page'
import { Field } from '@/shared/ui/field'

import { AuthCard, SUBMIT_CLASS } from '../auth-card'

import { useForgotPassword } from './use-forgot-password'

const DynamicRecaptcha = dynamic(() => import('../recaptcha').then(mod => mod.Recaptcha))

export function ForgotPassword() {
	'use no memo'
	const t = useTranslations()

	const {
		form: {
			register,
			handleSubmit,
			formState: { errors }
		},
		onSubmit,
		recaptchaRef,
		isPending,
		isSuccess
	} = useForgotPassword()

	return (
		<AuthCard title={t('auth.recovery')}>
			{isSuccess ? (
				<p
					role='status'
					className='text-center text-[14rem] text-white-60'
				>
					{t('auth.recoverySent')}
				</p>
			) : (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className='flex flex-col gap-[16rem]'
				>
					<Field
						label={t('auth.email')}
						type='email'
						autoComplete='email'
						registration={register('email', { required: t('auth.emailRequired') })}
						error={errors.email?.message}
						placeholder={t('auth.enterEmail')}
						disabled={isPending}
					/>
					<DynamicRecaptcha recaptchaRef={recaptchaRef} />
					<button
						type='submit'
						disabled={isPending}
						className={SUBMIT_CLASS}
					>
						{isPending ? t('common.sending') : t('auth.sendLink')}
					</button>
				</form>
			)}
			<Link
				href={PAGE.AUTH}
				className='transition-fast text-center text-[14rem] text-accent hover-desktop:opacity-80'
			>
				{t('auth.backToLogin')}
			</Link>
		</AuthCard>
	)
}
