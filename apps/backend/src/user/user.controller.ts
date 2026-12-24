import { AuthCookieService } from '@/auth/auth-cookie.service'
import { Auth } from '@/auth/decorators/auth.decorator'
import { SessionService } from '@/auth/session.service'
import { PaginationQueryDto } from '@/dto/pagination.dto'
import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	Put,
	Query,
	Res
} from '@nestjs/common'
import type { Response } from 'express'
import { CurrentUser } from './decorators/user.decorator'
import { DeleteAccountDto } from './dto/delete-account.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import { UserService } from './user.service'

@Auth()
@Controller('users')
export class UserController {
	constructor(
		private readonly userService: UserService,
		private readonly sessionService: SessionService,
		private readonly authCookieService: AuthCookieService
	) {}

	@Get('profile')
	getProfile(@CurrentUser('id') id: string) {
		return this.userService.getProfile(id)
	}

	@Get('liked-videos')
	getLikedVideos(
		@CurrentUser('id') id: string,
		@Query() pagination: PaginationQueryDto
	) {
		return this.userService.getLikedVideos(id, pagination)
	}

	@Get('subscribed-videos')
	getSubscribedVideos(
		@CurrentUser('id') id: string,
		@Query() pagination: PaginationQueryDto
	) {
		return this.userService.getSubscribedVideos(id, pagination)
	}

	@Put('profile')
	@HttpCode(200)
	async updateProfile(
		@CurrentUser('id') id: string,
		@Body() dto: UpdateUserDto,
		@Res({ passthrough: true }) res: Response
	) {
		const profile = await this.userService.updateProfile(id, dto)

		if (dto.password) {
			this.authCookieService.setTokens(
				res,
				await this.sessionService.create(id)
			)
		}

		return profile
	}

	@Delete('profile')
	async deleteAccount(
		@CurrentUser('id') id: string,
		@Body() { password }: DeleteAccountDto,
		@Res({ passthrough: true }) res: Response
	) {
		await this.userService.deleteAccount(id, password)
		this.authCookieService.clearTokens(res)
		return true
	}
}
