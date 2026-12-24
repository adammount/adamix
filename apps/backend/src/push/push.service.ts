import { PrismaService } from '@/prisma/prisma.service'
import { Inject, Injectable, Logger } from '@nestjs/common'
import type { PushSubscriptionDto } from './dto/push-subscription.dto'
import {
	type IPushMessage,
	type IPushTarget,
	PUSH_PROVIDER,
	type PushProvider
} from './push.provider'

@Injectable()
export class PushService {
	private readonly logger = new Logger(PushService.name)

	constructor(
		private readonly prisma: PrismaService,
		@Inject(PUSH_PROVIDER) private readonly provider: PushProvider
	) {}

	getConfig() {
		return { publicKey: this.provider.publicKey }
	}

	async subscribe(
		userId: string,
		{ endpoint, p256dh, auth }: PushSubscriptionDto
	) {
		const data = { userId, p256dh, auth }
		await this.prisma.pushSubscription.upsert({
			where: { endpoint },
			update: data,
			create: { endpoint, ...data }
		})
		return true
	}

	async unsubscribe(userId: string, endpoint: string) {
		await this.prisma.pushSubscription.deleteMany({
			where: { endpoint, userId }
		})
		return true
	}

	async send(targets: IPushTarget[], message: IPushMessage) {
		if (!this.provider.publicKey) return

		await Promise.all(targets.map(target => this.sendOne(target, message)))
	}

	private async sendOne(target: IPushTarget, message: IPushMessage) {
		try {
			const result = await this.provider.send(target, message)
			if (result === 'expired') {
				await this.prisma.pushSubscription.deleteMany({
					where: { endpoint: target.endpoint }
				})
			}
		} catch (err) {
			this.logger.warn(`Push was not sent: ${err}`)
		}
	}
}
