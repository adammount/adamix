import { getData, instance } from '@/shared/api/axios'
import type { IPaginationParams } from '@/shared/types/pagination.types'

import type { IWatchHistoryResponse } from '../model/video.types'

class WatchHistoryService {
	private _WATCH_HISTORY = '/watch-history'

	getUserHistory(params?: IPaginationParams) {
		return instance.get<IWatchHistoryResponse>(this._WATCH_HISTORY, { params }).then(getData)
	}

	addToHistory(videoId: string) {
		return instance.post<{ position: number }>(this._WATCH_HISTORY, { videoId }).then(getData)
	}

	savePosition(videoId: string, position: number) {
		return instance.put(`${this._WATCH_HISTORY}/${videoId}`, { position })
	}

	removeFromHistory(videoId: string) {
		return instance.delete(`${this._WATCH_HISTORY}/${videoId}`)
	}

	clearHistory() {
		return instance.delete(this._WATCH_HISTORY)
	}
}

export const watchHistoryService = new WatchHistoryService()
