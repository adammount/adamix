import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import webPush from 'web-push'
import type {
	IPushMessage,
	IPushTarget,
	PushProvider,
	PushResult
} from './push.provider'

const TTL_SECONDS = 24 * 60 * 60
const TIMEOUT_MS = 10_000
const EXPIRED_STATUSES = [404, 410]

@Injectable()
export class WebPushProvider implements PushProvider {
	readonly publicKey: string | null
	private readonly privateKey: string | null
	private readonly subject: string

	constructor(configService: ConfigService) {
		this.publicKey = configService.get('VAPID_PUBLIC_KEY') || null
		this.privateKey = configService.get('VAPID_PRIVATE_KEY') || null
		this.subject = configService.get('CLIENT_URL') || 'http://localhost:3000'
	}

	async send(
		{ endpoint, p256dh, auth }: IPushTarget,
		message: IPushMessage
	): Promise<PushResult> {
		if (!this.publicKey || !this.privateKey) {
			throw new Error('VAPID keys are not set')
		}

		try {
			await webPush.sendNotification(
				{ endpoint, keys: { p256dh, auth } },
				JSON.stringify(message),
				{
					vapidDetails: {
						subject: this.subject,
						publicKey: this.publicKey,
						privateKey: this.privateKey
					},
					TTL: TTL_SECONDS,
					timeout: TIMEOUT_MS
				}
			)
			return 'sent'
		} catch (err) {
			if (
				err instanceof webPush.WebPushError &&
				EXPIRED_STATUSES.includes(err.statusCode)
			) {
				return 'expired'
			}
			throw err
		}
	}
}
