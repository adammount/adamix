import { useTranslations } from 'next-intl'

import { VIDEO_QUALITIES } from '@/entities/video'

import { Select } from '@/shared/ui/select'

import { SettingsPanel } from './settings-panel'
import type { ISettingsPanelProps } from './settings-panel.types'
import { SettingsRow } from './settings-row'
import { SwitchRow } from './switch-row'

const QUALITY_OPTIONS = VIDEO_QUALITIES.map(quality => ({ label: quality, value: quality }))

export function PlaybackPanel({ settings, update }: ISettingsPanelProps) {
	const t = useTranslations()
	const handleQualityChange = (value: string) => {
		const defaultQuality = VIDEO_QUALITIES.find(quality => quality === value)
		if (defaultQuality) update({ defaultQuality })
	}

	return (
		<SettingsPanel title={t('settings.playback')}>
			<SettingsRow label={t('settings.defaultQuality')}>
				<Select
					label={t('settings.defaultQuality')}
					value={settings.defaultQuality}
					onChange={handleQualityChange}
					options={QUALITY_OPTIONS}
				/>
			</SettingsRow>
			<SwitchRow
				label={t('video.autoplay')}
				isChecked={settings.autoplay}
				onChange={autoplay => update({ autoplay })}
			/>
			<SwitchRow
				label={t('settings.dataSaver')}
				isChecked={settings.dataSaver}
				onChange={dataSaver => update({ dataSaver })}
			/>
		</SettingsPanel>
	)
}
