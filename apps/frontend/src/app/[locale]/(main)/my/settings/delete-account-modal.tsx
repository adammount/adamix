import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

import { endSession } from '@/entities/session'
import { userService } from '@/entities/user'

import { PAGE } from '@/shared/config/public-page'
import { useErrorMessage } from '@/shared/i18n/use-error-message'
import { Field } from '@/shared/ui/field'
import { Modal } from '@/shared/ui/modal'

interface IDeleteForm {
	password: string
}

export function DeleteAccountModal({ onClose }: { onClose: () => void }) {
	'use no memo'
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()

	const router = useRouter()
	const queryClient = useQueryClient()
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<IDeleteForm>()

	const { mutate: deleteAccount, isPending } = useMutation({
		mutationKey: ['delete account'],
		mutationFn: ({ password }: IDeleteForm) => userService.deleteAccount(password),
		onSuccess() {
			endSession()
			queryClient.clear()
			toast.success(t('settings.accountDeleted'))
			router.replace(PAGE.HOME)
			router.refresh()
		},
		onError(error) {
			toast.error(getErrorMessage(error, t('settings.deleteAccountFailed')))
		}
	})

	return (
		<Modal
			title={t('settings.deleteAccountTitle')}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<form
				onSubmit={handleSubmit(data => deleteAccount(data))}
				className='flex flex-col gap-[16rem]'
			>
				<p className='text-[14rem] text-white-60'>{t('settings.deleteAccountText')}</p>
				<Field
					label={t('auth.currentPassword')}
					type='password'
					autoComplete='current-password'
					registration={register('password', { required: t('auth.passwordRequired') })}
					error={errors.password?.message}
				/>
				<div className='flex justify-end gap-[12rem]'>
					<button
						type='button'
						onClick={onClose}
						className='glass-action'
					>
						{t('common.cancel')}
					</button>
					<button
						type='submit'
						disabled={isPending}
						className='danger-action'
					>
						{isPending ? t('common.deleting') : t('settings.deleteAccountAction')}
					</button>
				</div>
			</form>
		</Modal>
	)
}
