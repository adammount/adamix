import { PUBLIC_VIDEO } from '@/video/video-visibility'
import { PrismaService } from '@/prisma/prisma.service'
import { VideoQueryDto } from '@/video/dto/video-query.dto'
import { VideoService } from '@/video/video.service'
import {
	ConflictException,
	Injectable,
	NotFoundException
} from '@nestjs/common'
import type { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto'

@Injectable()
export class CategoryService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly videoService: VideoService
	) {}

	async getAll() {
		return this.prisma.category.findMany({
			orderBy: { name: 'asc' },
			include: {
				_count: { select: { videos: { where: PUBLIC_VIDEO } } },
				videos: {
					where: PUBLIC_VIDEO,
					orderBy: { viewsCount: 'desc' },
					take: 1,
					select: { thumbnailUrl: true }
				}
			}
		})
	}

	async getBySlug(slug: string, query: VideoQueryDto) {
		const category = await this.prisma.category.findUnique({ where: { slug } })
		if (!category) throw new NotFoundException('Category not found')

		const page = await this.videoService.getPublicPage(
			{ categories: { some: { id: category.id } } },
			query
		)

		return { category, ...page }
	}

	async create(dto: CreateCategoryDto) {
		await this.ensureIsFree(dto)
		return this.prisma.category.create({ data: dto })
	}

	async update(id: string, dto: UpdateCategoryDto) {
		await this.ensureIsFree(dto, id)

		const { count } = await this.prisma.category.updateMany({
			where: { id },
			data: dto
		})
		if (!count) throw new NotFoundException('Category not found')

		return { id }
	}

	async delete(id: string) {
		await this.prisma.category.deleteMany({ where: { id } })
		return { id }
	}

	private async ensureIsFree({ name, slug }: UpdateCategoryDto, id?: string) {
		const existing = await this.prisma.category.count({
			where: { id: { not: id }, OR: [{ name }, { slug }] }
		})
		if (existing) throw new ConflictException('Category already exists')
	}
}
