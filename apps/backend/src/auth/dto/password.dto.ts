import { PickType } from '@nestjs/mapped-types'
import { IsNotEmpty, IsString } from 'class-validator'
import { AuthDto } from './auth.dto'

export class ForgotPasswordDto extends PickType(AuthDto, ['email']) {}

export class ResetPasswordDto extends PickType(AuthDto, ['password']) {
	@IsString()
	@IsNotEmpty()
	token: string
}
