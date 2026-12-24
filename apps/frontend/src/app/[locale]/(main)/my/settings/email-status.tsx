import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { authService } from '@/entities/session'

import { useErrorMessage } from '@/shared/i18n/use-error-message'

export function EmailStatus({ isVerified }: { isVerified: boolean }) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const {
		mutate: resend,
		isPending,
		isSuccess
	} = useMutation({
		mutationKey: ['resend verification'],
		mutationFn: () => authService.resendVerification(),
		onSuccess: () => toast.success(t('settings.emailSent')),
		onError(error) {
			toast.error(getErrorMessage(error, t('settings.emailFailed')))
		}
	})

	if (isVerified) return <p className='text-[12rem] text-success'>{t('settings.emailVerified')}</p>

	return (
		<div className='flex flex-wrap items-center justify-between gap-[8rem] text-[12rem] text-white-60'>
			<span>{t('settings.emailNotVerified')}</span>
			<button
				type='button'
				onClick={() => resend()}
				disabled={isPending || isSuccess}
				className='disabled-state transition-fast text-accent not-disabled:hover-desktop:opacity-80'
			>
				{isPending ? t('common.sending') : isSuccess ? t('settings.sent') : t('settings.sendAgain')}
			</button>
		</div>
	)
}
