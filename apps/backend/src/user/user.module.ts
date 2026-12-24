import { AuthModule } from '@/auth/auth.module'
import { MediaModule } from '@/media/media.module'
import { VideoModule } from '@/video/video.module'
import { Module } from '@nestjs/common'
import { UserController } from './user.controller'
import { UserService } from './user.service'

@Module({
	imports: [AuthModule, MediaModule, VideoModule],
	providers: [UserService],
	controllers: [UserController]
})
export class UserModule {}
