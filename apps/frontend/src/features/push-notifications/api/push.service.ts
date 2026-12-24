import { getData, instance } from '@/shared/api/axios'

interface IPushSubscriptionData {
	endpoint: string
	p256dh: string
	auth: string
}

class PushService {
	private _PUSH = '/push'

	getConfig() {
		return instance.get<{ publicKey: string | null }>(`${this._PUSH}/config`).then(getData)
	}

	subscribe(data: IPushSubscriptionData) {
		return instance.post(`${this._PUSH}/subscriptions`, data)
	}

	unsubscribe(endpoint: string) {
		return instance.delete(`${this._PUSH}/subscriptions`, { data: { endpoint } })
	}
}

export const pushService = new PushService()
