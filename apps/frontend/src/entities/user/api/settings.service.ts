import { getData, instance } from '@/shared/api/axios'

import type { IUserSettings, IUserSettingsUpdate } from '../model/settings.types'

class SettingsService {
	private _SETTINGS = '/settings'

	getSettings() {
		return instance.get<IUserSettings>(this._SETTINGS).then(getData)
	}

	updateSettings(data: IUserSettingsUpdate) {
		return instance.put<IUserSettings>(this._SETTINGS, data).then(getData)
	}
}

export const settingsService = new SettingsService()
