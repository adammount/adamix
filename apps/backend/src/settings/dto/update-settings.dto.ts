import { type Locale, LOCALES } from '@/i18n/locale'
import { EnumVideoPlayerQuality } from '@/video/dto/video.types'
import { IsBoolean, IsEnum, IsIn, IsOptional } from 'class-validator'

export class UpdateSettingsDto {
	@IsOptional()
	@IsBoolean()
	watchHistory?: boolean

	@IsOptional()
	@IsBoolean()
	profileVisibility?: boolean

	@IsOptional()
	@IsBoolean()
	emailNotifications?: boolean

	@IsOptional()
	@IsBoolean()
	newVideoAlerts?: boolean

	@IsOptional()
	@IsBoolean()
	commentMentions?: boolean

	@IsOptional()
	@IsBoolean()
	dataSaver?: boolean

	@IsOptional()
	@IsEnum(EnumVideoPlayerQuality)
	defaultQuality?: EnumVideoPlayerQuality

	@IsOptional()
	@IsBoolean()
	autoplay?: boolean

	@IsOptional()
	@IsIn(LOCALES)
	language?: Locale
}
