import { UserRole } from '@/generated/prisma'
import { IsBoolean, IsEnum, IsOptional } from 'class-validator'

export class UpdateAdminUserDto {
	@IsOptional()
	@IsBoolean()
	isBlocked?: boolean

	@IsOptional()
	@IsBoolean()
	isVerified?: boolean

	@IsOptional()
	@IsEnum(UserRole)
	role?: UserRole
}

export class UpdateAdminVideoDto {
	@IsBoolean()
	isBlocked: boolean
}
