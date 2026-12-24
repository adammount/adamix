import type { EnumVideoPlayerQuality } from '@/entities/video'

import type { AppLocale } from '@/shared/i18n/routing'

export interface IUserSettings {
	id: string
	userId: string

	emailNotifications: boolean
	newVideoAlerts: boolean
	commentMentions: boolean

	profileVisibility: boolean
	watchHistory: boolean

	defaultQuality: EnumVideoPlayerQuality
	autoplay: boolean
	dataSaver: boolean
	language: AppLocale

	createdAt: string
	updatedAt: string
}

export type IUserSettingsUpdate = Partial<
	Omit<IUserSettings, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
>
