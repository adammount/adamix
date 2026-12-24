import { Eye, History } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { SettingsPanel } from './settings-panel'
import type { ISettingsPanelProps } from './settings-panel.types'
import { SwitchRow } from './switch-row'

export function PrivacyPanel({ settings, update }: ISettingsPanelProps) {
	const t = useTranslations()
	return (
		<SettingsPanel title={t('settings.privacy')}>
			<SwitchRow
				icon={Eye}
				label={t('settings.profileVisibility')}
				isChecked={settings.profileVisibility}
				onChange={profileVisibility => update({ profileVisibility })}
			/>
			<SwitchRow
				icon={History}
				label={t('settings.watchHistory')}
				isChecked={settings.watchHistory}
				onChange={watchHistory => update({ watchHistory })}
			/>
		</SettingsPanel>
	)
}
