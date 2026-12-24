import { AdminAuth } from '@/auth/decorators/auth.decorator'
import { VideoQueryDto } from '@/video/dto/video-query.dto'
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query
} from '@nestjs/common'
import { CategoryService } from './category.service'
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto'

@Controller('categories')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Get()
	getAll() {
		return this.categoryService.getAll()
	}

	@Get(':slug')
	getBySlug(@Param('slug') slug: string, @Query() query: VideoQueryDto) {
		return this.categoryService.getBySlug(slug, query)
	}

	@Post()
	@AdminAuth()
	create(@Body() dto: CreateCategoryDto) {
		return this.categoryService.create(dto)
	}

	@Patch(':id')
	@AdminAuth()
	update(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
		return this.categoryService.update(id, dto)
	}

	@Delete(':id')
	@AdminAuth()
	delete(@Param('id') id: string) {
		return this.categoryService.delete(id)
	}
}
