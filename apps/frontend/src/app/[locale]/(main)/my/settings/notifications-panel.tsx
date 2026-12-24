import { BellRing, Mail, MessageSquare, Video } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { usePushNotifications } from '@/features/push-notifications'

import { useProfile } from '@/entities/user'

import { SettingsPanel } from './settings-panel'
import type { ISettingsPanelProps } from './settings-panel.types'
import { SwitchRow } from './switch-row'

export function NotificationsPanel({ settings, update }: ISettingsPanelProps) {
	const t = useTranslations()
	const { profile } = useProfile()
	const push = usePushNotifications()
	const hasChannel = settings.emailNotifications || (push.isAvailable && push.isEnabled)

	return (
		<SettingsPanel title={t('settings.notifications')}>
			<SwitchRow
				icon={Mail}
				label={t('settings.emailNotifications')}
				isChecked={settings.emailNotifications}
				onChange={emailNotifications => update({ emailNotifications })}
			/>
			{push.isAvailable && (
				<SwitchRow
					icon={BellRing}
					label={t('push.label')}
					isChecked={push.isEnabled}
					onChange={push.toggle}
					disabled={push.isPending}
				/>
			)}
			<SwitchRow
				icon={Video}
				label={t('settings.newVideos')}
				isChecked={settings.newVideoAlerts}
				onChange={newVideoAlerts => update({ newVideoAlerts })}
				disabled={!hasChannel}
			/>
			<SwitchRow
				icon={MessageSquare}
				label={t('settings.replies')}
				isChecked={settings.commentMentions}
				onChange={commentMentions => update({ commentMentions })}
				disabled={!hasChannel}
			/>
			{profile && !profile.isEmailVerified && (
				<p className='text-[12rem] text-white-60'>{t('settings.verifyHint')}</p>
			)}
		</SettingsPanel>
	)
}
