import { Auth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import { Controller, Get, Param, Patch } from '@nestjs/common'
import { ChannelService } from './channel.service'

@Controller('channels')
export class ChannelController {
	constructor(private readonly channelService: ChannelService) {}

	@Get('dashboard')
	@Auth()
	getDashboard(@CurrentUser('id') userId: string) {
		return this.channelService.getDashboard(userId)
	}

	@Get('by-slug/:slug')
	bySlug(@Param('slug') slug: string) {
		return this.channelService.bySlug(slug)
	}

	@Patch('toggle-subscribe/:slug')
	@Auth()
	toggleSubscribe(
		@Param('slug') slug: string,
		@CurrentUser('id') userId: string
	) {
		return this.channelService.toggleSubscribe(slug, userId)
	}
}
