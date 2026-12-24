import { EnumVideoPlayerQuality, VIDEO_QUALITIES, getAvailableQualities } from './video-qualities'

interface IQualityPreferences {
	defaultQuality: EnumVideoPlayerQuality
	dataSaver: boolean
}

const DATA_SAVER_QUALITY = EnumVideoPlayerQuality['480p']

export function getPreferredQuality(
	maxResolution: EnumVideoPlayerQuality,
	preferences?: IQualityPreferences
) {
	if (!preferences) return maxResolution

	const { defaultQuality, dataSaver } = preferences
	const limit = Math.max(
		VIDEO_QUALITIES.indexOf(defaultQuality),
		dataSaver ? VIDEO_QUALITIES.indexOf(DATA_SAVER_QUALITY) : 0
	)
	const available = getAvailableQualities(maxResolution)

	return (
		available.find(quality => VIDEO_QUALITIES.indexOf(quality) >= limit) ??
		available[available.length - 1]
	)
}
