import { expect, it } from 'vitest'

import { EnumVideoPlayerQuality, getAvailableQualities } from './video-qualities'

it('offers the uploaded quality and everything below it', () => {
	expect(getAvailableQualities(EnumVideoPlayerQuality['720p'])).toEqual(['720p', '480p', '360p'])
	expect(getAvailableQualities('unknown' as EnumVideoPlayerQuality)).toEqual(['360p'])
})
