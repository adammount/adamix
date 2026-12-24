import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'

import { useUpdateProfile } from '@/entities/user'

import { Field } from '@/shared/ui/field'
import { Modal } from '@/shared/ui/modal'

interface ICredentialsForm {
	value: string
	currentPassword: string
}

const FIELDS = {
	email: {
		title: 'settings.changeEmail',
		label: 'settings.newEmail',
		type: 'email',
		autoComplete: 'email'
	},
	password: {
		title: 'settings.changePassword',
		label: 'auth.newPassword',
		type: 'password',
		autoComplete: 'new-password'
	}
} as const

export type CredentialsField = keyof typeof FIELDS

interface Props {
	field: CredentialsField
	onClose: () => void
}

export function CredentialsModal({ field, onClose }: Props) {
	'use no memo'
	const t = useTranslations()

	const { title, label, type, autoComplete } = FIELDS[field]
	const { mutate: save, isPending } = useUpdateProfile()
	const {
		register,
		handleSubmit,
		formState: { errors }
	} = useForm<ICredentialsForm>()

	const onSubmit = ({ value, currentPassword }: ICredentialsForm) => {
		save({ [field]: value, currentPassword }, { onSuccess: onClose })
	}

	return (
		<Modal
			title={t(title)}
			onClose={onClose}
			className='w-[440rem] max-w-full'
		>
			<form
				onSubmit={handleSubmit(onSubmit)}
				className='flex flex-col gap-[16rem]'
			>
				<Field
					label={t(label)}
					type={type}
					autoComplete={autoComplete}
					registration={register('value', {
						required: t('common.required', { label: t(label) }),
						...(field === 'password' && {
							minLength: { value: 6, message: t('auth.passwordTooShort') }
						})
					})}
					error={errors.value?.message}
				/>
				<Field
					label={t('auth.currentPassword')}
					type='password'
					autoComplete='current-password'
					registration={register('currentPassword', {
						required: t('auth.currentPasswordRequired')
					})}
					error={errors.currentPassword?.message}
				/>
				<button
					type='submit'
					disabled={isPending}
					className='primary-action mt-[8rem]'
				>
					{isPending ? t('common.saving') : t('common.save')}
				</button>
			</form>
		</Modal>
	)
}
