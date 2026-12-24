import { getData, instance } from '@/shared/api/axios'

import type { IPlaylistData, IPlaylistDetail, IUserPlaylist } from '../model/playlist.types'

class PlaylistService {
	private _PLAYLISTS = '/playlists'

	getUserPlaylists() {
		return instance.get<IUserPlaylist[]>(this._PLAYLISTS).then(getData)
	}

	getPlaylistById(playlistId: string) {
		return instance.get<IPlaylistDetail>(`${this._PLAYLISTS}/${playlistId}`).then(getData)
	}

	toggleVideoInPlaylist(playlistId: string, videoId: string) {
		return instance.post(`${this._PLAYLISTS}/${playlistId}/toggle-video`, { videoId })
	}

	createPlaylist({ videoPublicId, ...data }: IPlaylistData) {
		return instance.post(this._PLAYLISTS, {
			...data,
			videoPublicId: videoPublicId || undefined
		})
	}

	updatePlaylist(id: string, { title, isPublic }: IPlaylistData) {
		return instance.patch(`${this._PLAYLISTS}/${id}`, { title, isPublic })
	}

	reorderVideos(id: string, videoIds: string[]) {
		return instance.put(`${this._PLAYLISTS}/${id}/order`, { videoIds })
	}

	deletePlaylist(id: string) {
		return instance.delete(`${this._PLAYLISTS}/${id}`)
	}
}

export const playlistService = new PlaylistService()
