import { VideoModule } from '@/video/video.module'
import { Module } from '@nestjs/common'
import { CategoryController } from './category.controller'
import { CategoryService } from './category.service'

@Module({
	imports: [VideoModule],
	controllers: [CategoryController],
	providers: [CategoryService]
})
export class CategoryModule {}
