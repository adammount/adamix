export const PUSH_PROVIDER = Symbol('PUSH_PROVIDER')

export interface IPushTarget {
	endpoint: string
	p256dh: string
	auth: string
}

export interface IPushMessage {
	title: string
	body: string
	url: string
}

export type PushResult = 'sent' | 'expired'

export interface PushProvider {
	readonly publicKey: string | null
	send(target: IPushTarget, message: IPushMessage): Promise<PushResult>
}
