import { Module } from '@nestjs/common'
import { PushController } from './push.controller'
import { PUSH_PROVIDER } from './push.provider'
import { PushService } from './push.service'
import { WebPushProvider } from './web-push.provider'

@Module({
	controllers: [PushController],
	providers: [
		PushService,
		{ provide: PUSH_PROVIDER, useClass: WebPushProvider }
	],
	exports: [PushService]
})
export class PushModule {}
