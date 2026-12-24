import { axiosClassic, getData, instance } from '@/shared/api/axios'

import type { IChannelDetail } from '../model/channel.types'
import type { IDashboard } from '../model/dashboard.types'

class ChannelService {
	private _CHANNELS = '/channels'

	getDashboard() {
		return instance.get<IDashboard>(`${this._CHANNELS}/dashboard`).then(getData)
	}

	bySlug(slug: string) {
		return axiosClassic.get<IChannelDetail>(`${this._CHANNELS}/by-slug/${slug}`).then(getData)
	}

	toggleSubscribe(slug: string) {
		return instance.patch(`${this._CHANNELS}/toggle-subscribe/${slug}`)
	}
}

export const channelService = new ChannelService()
