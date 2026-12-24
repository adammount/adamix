import type { IUserSettings, IUserSettingsUpdate } from '@/entities/user'

export interface ISettingsPanelProps {
	settings: IUserSettings
	update: (patch: IUserSettingsUpdate) => void
}
