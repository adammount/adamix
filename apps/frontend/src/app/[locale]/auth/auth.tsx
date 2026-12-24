'use client'

import { useTranslations } from 'next-intl'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import type { IAuthForm } from '@/entities/session'

import { PAGE } from '@/shared/config/public-page'
import { Field } from '@/shared/ui/field'

import { AuthCard, SUBMIT_CLASS } from './auth-card'
import { SwitchAuth } from './switch-auth'
import { type AuthType, useAuthForm } from './use-auth-form'

const DynamicRecaptcha = dynamic(() => import('./recaptcha').then(mod => mod.Recaptcha))

export function Auth() {
	const t = useTranslations()
	const [type, setType] = useState<AuthType>('login')
	const isLogin = type === 'login'

	const {
		register,
		handleSubmit,
		formState: { errors },
		reset
	} = useForm<IAuthForm>({
		mode: 'onChange'
	})

	const { isLoading, onSubmit, recaptchaRef } = useAuthForm(type, reset)

	return (
		<AuthCard title={isLogin ? t('auth.welcome') : t('auth.createAccount')}>
			<SwitchAuth
				active={type}
				onChange={setType}
			/>

			<form
				onSubmit={handleSubmit(onSubmit)}
				className='flex flex-col gap-[16rem]'
			>
				<div className='flex flex-col gap-[16rem]'>
					<Field
						label={t('auth.email')}
						type='email'
						autoComplete='email'
						registration={register('email', { required: t('auth.emailRequired') })}
						error={errors.email?.message}
						placeholder={t('auth.enterEmail')}
						disabled={isLoading}
					/>
					<Field
						label={t('auth.password')}
						type='password'
						autoComplete={isLogin ? 'current-password' : 'new-password'}
						registration={register('password', {
							required: t('auth.passwordRequired'),
							...(!isLogin && {
								minLength: { value: 6, message: t('auth.passwordTooShort') }
							})
						})}
						error={errors.password?.message}
						placeholder={t('auth.enterPassword')}
						disabled={isLoading}
					/>
					{!isLogin && (
						<div className='animate-fade-in'>
							<Field
								label={t('auth.confirmation')}
								type='password'
								autoComplete='new-password'
								registration={register('confirmPassword', {
									required: t('auth.confirmationRequired'),
									validate: (value, { password }) => value === password || t('auth.passwordsDiffer')
								})}
								error={errors.confirmPassword?.message}
								placeholder={t('auth.enterPasswordAgain')}
								disabled={isLoading}
							/>
						</div>
					)}

					<DynamicRecaptcha recaptchaRef={recaptchaRef} />
				</div>

				<button
					type='submit'
					disabled={isLoading}
					className={SUBMIT_CLASS}
				>
					{isLoading ? t('common.loading') : isLogin ? t('auth.login') : t('auth.register')}
				</button>
			</form>
			{isLogin && (
				<Link
					href={PAGE.FORGOT_PASSWORD}
					className='transition-fast text-center text-[14rem] text-accent hover-desktop:opacity-80'
				>
					{t('auth.forgot')}
				</Link>
			)}
		</AuthCard>
	)
}
