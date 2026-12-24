import { Auth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import { Body, Controller, Delete, Get, HttpCode, Post } from '@nestjs/common'
import {
	PushEndpointDto,
	PushSubscriptionDto
} from './dto/push-subscription.dto'
import { PushService } from './push.service'

@Auth()
@Controller('push')
export class PushController {
	constructor(private readonly pushService: PushService) {}

	@Get('config')
	getConfig() {
		return this.pushService.getConfig()
	}

	@Post('subscriptions')
	@HttpCode(200)
	subscribe(
		@CurrentUser('id') userId: string,
		@Body() dto: PushSubscriptionDto
	) {
		return this.pushService.subscribe(userId, dto)
	}

	@Delete('subscriptions')
	unsubscribe(
		@CurrentUser('id') userId: string,
		@Body() { endpoint }: PushEndpointDto
	) {
		return this.pushService.unsubscribe(userId, endpoint)
	}
}
