'use client'

import { AtSign, Languages, Lock, Trash2, UserRound } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type FocusEvent, useState } from 'react'
import { toast } from 'react-hot-toast'

import { useSwitchLanguage } from '@/features/switch-language'
import { UploadButton, useUpload } from '@/features/upload-file'

import { useProfile, useUpdateProfile } from '@/entities/user'

import { LOCALE_NAMES, routing } from '@/shared/i18n/routing'
import { Presence } from '@/shared/ui/presence'
import { Select } from '@/shared/ui/select'
import { SettingsField } from '@/shared/ui/settings-field'

import { type CredentialsField, CredentialsModal } from './credentials-modal'
import { DeleteAccountModal } from './delete-account-modal'
import { EmailStatus } from './email-status'
import { SettingsPanel } from './settings-panel'
import { SettingsRow } from './settings-row'

const BUTTON_CLASS = 'glass-action shrink-0 px-[17rem] py-[8rem] text-[12rem] md:text-[14rem]'

const LANGUAGE_OPTIONS = routing.locales.map(value => ({ value, label: LOCALE_NAMES[value] }))

export function AccountPanel() {
	const t = useTranslations()
	const { profile } = useProfile()
	const { locale, switchLanguage } = useSwitchLanguage()
	const { mutate: save } = useUpdateProfile()
	const [credentialsField, setCredentialsField] = useState<CredentialsField | null>(null)
	const [isDeleting, setIsDeleting] = useState(false)

	const { uploadFile, isLoading } = useUpload({
		folder: 'avatars',
		onSuccess({ url }) {
			if (profile?.channel) save({ channel: { slug: profile.channel.slug, avatarUrl: url } })
			else toast.error(t('settings.createChannelFirst'))
		}
	})

	const handleLanguageChange = (value: string) => {
		const language = routing.locales.find(item => item === value)
		if (language) switchLanguage(language)
	}

	const handleNameBlur = ({ target }: FocusEvent<HTMLInputElement>) => {
		const name = target.value.trim()
		if (name && name !== profile?.name) save({ name })
	}

	return (
		<SettingsPanel title={t('settings.account')}>
			<SettingsRow
				icon={UserRound}
				label={t('settings.picture')}
			>
				<UploadButton
					label={t('settings.pictureLower')}
					isLoading={isLoading}
					onSelect={uploadFile}
				/>
			</SettingsRow>

			<SettingsRow
				icon={UserRound}
				label={t('settings.username')}
			>
				<SettingsField
					key={`name-${profile?.id}`}
					label={t('settings.username')}
					autoComplete='name'
					defaultValue={profile?.name ?? ''}
					onBlur={handleNameBlur}
					placeholder={t('settings.yourName')}
				/>
			</SettingsRow>

			<SettingsRow
				icon={AtSign}
				label={profile?.email ?? t('auth.email')}
			>
				<button
					type='button'
					onClick={() => setCredentialsField('email')}
					className={BUTTON_CLASS}
				>
					{t('settings.changeEmail')}
				</button>
			</SettingsRow>
			{profile && <EmailStatus isVerified={profile.isEmailVerified} />}

			<SettingsRow
				icon={Languages}
				label={t('settings.language')}
			>
				<Select
					label={t('settings.language')}
					value={locale}
					onChange={handleLanguageChange}
					options={LANGUAGE_OPTIONS}
				/>
			</SettingsRow>

			<SettingsRow
				icon={Lock}
				label={t('auth.password')}
			>
				<button
					type='button'
					onClick={() => setCredentialsField('password')}
					className={BUTTON_CLASS}
				>
					{t('settings.changePassword')}
				</button>
			</SettingsRow>

			<SettingsRow
				icon={Trash2}
				label={t('settings.deleteAccount')}
			>
				<button
					type='button'
					onClick={() => setIsDeleting(true)}
					className={BUTTON_CLASS}
				>
					{t('common.delete')}
				</button>
			</SettingsRow>

			<Presence>
				{credentialsField && (
					<CredentialsModal
						field={credentialsField}
						onClose={() => setCredentialsField(null)}
					/>
				)}
			</Presence>
			<Presence>
				{isDeleting && <DeleteAccountModal onClose={() => setIsDeleting(false)} />}
			</Presence>
		</SettingsPanel>
	)
}
