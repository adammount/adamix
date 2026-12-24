import { Auth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import { Body, Controller, Get, HttpCode, Put } from '@nestjs/common'
import { UpdateSettingsDto } from './dto/update-settings.dto'
import { SettingsService } from './settings.service'

@Auth()
@Controller('settings')
export class SettingsController {
	constructor(private readonly settingsService: SettingsService) {}

	@Get()
	getSettings(@CurrentUser('id') userId: string) {
		return this.settingsService.getByUserId(userId)
	}

	@Put()
	@HttpCode(200)
	updateSettings(
		@CurrentUser('id') userId: string,
		@Body() dto: UpdateSettingsDto
	) {
		return this.settingsService.update(userId, dto)
	}
}
