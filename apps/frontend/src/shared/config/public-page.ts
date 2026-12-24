class PublicPage {
	AUTH = '/auth'
	FORGOT_PASSWORD = '/auth/forgot-password'

	HOME = '/'
	TRENDING = '/trending'
	SUBSCRIPTIONS = '/my/subscriptions'

	MY_CHANNEL = '/my-channel'
	HISTORY = '/my/history'
	LIKED_VIDEOS = '/my/liked-videos'
	SETTINGS = '/my/settings'

	ADMIN = '/admin'
	ADMIN_USERS = `${this.ADMIN}/users`
	ADMIN_VIDEOS = `${this.ADMIN}/videos`
	ADMIN_CATEGORIES = `${this.ADMIN}/categories`
	ADMIN_FEEDBACK = `${this.ADMIN}/feedback`

	VIDEO(path: string) {
		return `/v/${path}`
	}

	CHANNEL(path: string) {
		return `/c/${path}`
	}

	CATEGORY(slug: string) {
		return `/category/${slug}`
	}

	PLAYLISTS(path?: string) {
		return `/my/playlists${path ? `/${path}` : ''}`
	}

	SEARCH(searchTerm: string) {
		return `/s?term=${encodeURIComponent(searchTerm)}`
	}
}

export const PAGE = new PublicPage()
