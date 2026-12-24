import { UseGuards } from '@nestjs/common'
import { AdminGuard } from '../guards/admin.guard'
import { JwtAuthGuard } from '../guards/jwt.guard'
import { OptionalJwtAuthGuard } from '../guards/optional-jwt.guard'

export const Auth = () => UseGuards(JwtAuthGuard)

export const AdminAuth = () => UseGuards(JwtAuthGuard, AdminGuard)

export const OptionalAuth = () => UseGuards(OptionalJwtAuthGuard)
