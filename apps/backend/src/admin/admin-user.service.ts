import type { Prisma } from '@/generated/prisma'
import { PrismaService } from '@/prisma/prisma.service'
import type { PaginationQueryDto } from '@/dto/pagination.dto'
import { getPageMeta, getPageRange } from '@/utils/pagination.util'
import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
	type OnApplicationBootstrap
} from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { UpdateAdminUserDto } from './dto/admin.dto'

const ADMIN_USER_SELECT = {
	id: true,
	name: true,
	email: true,
	role: true,
	isBlocked: true,
	createdAt: true,
	channel: {
		select: {
			slug: true,
			avatarUrl: true,
			isVerified: true,
			_count: { select: { videos: true, subscribers: true } }
		}
	}
} satisfies Prisma.UserSelect

@Injectable()
export class AdminUserService implements OnApplicationBootstrap {
	private readonly logger = new Logger(AdminUserService.name)

	constructor(
		private readonly prisma: PrismaService,
		private readonly configService: ConfigService
	) {}

	async onApplicationBootstrap() {
		const emails = (this.configService.get<string>('ADMIN_EMAILS') ?? '')
			.split(',')
			.map(email => email.trim())
			.filter(Boolean)
		if (!emails.length) return

		const { count } = await this.prisma.user.updateMany({
			where: { email: { in: emails }, verificationToken: null, role: 'USER' },
			data: { role: 'ADMIN' }
		})
		if (count) this.logger.log(`Administrators added: ${count}`)
	}

	async getAll({ searchTerm, ...pagination }: PaginationQueryDto) {
		const contains = { contains: searchTerm, mode: 'insensitive' } as const
		const where: Prisma.UserWhereInput = searchTerm
			? {
					OR: [
						{ name: contains },
						{ email: contains },
						{ channel: { slug: contains } }
					]
				}
			: {}

		const [users, totalCount] = await Promise.all([
			this.prisma.user.findMany({
				where,
				select: ADMIN_USER_SELECT,
				orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
				...getPageRange(pagination)
			}),
			this.prisma.user.count({ where })
		])

		return { users, ...getPageMeta(pagination, totalCount) }
	}

	async update(
		id: string,
		adminId: string,
		{ isBlocked, isVerified, role }: UpdateAdminUserDto
	) {
		if (id === adminId && (isBlocked || role === 'USER')) {
			throw new BadRequestException('You cannot restrict your own account')
		}

		const user = await this.prisma.user.findUnique({
			where: { id },
			select: { channel: { select: { id: true } } }
		})
		if (!user) throw new NotFoundException('User not found')

		return this.prisma.user.update({
			where: { id },
			data: {
				isBlocked,
				role,
				...(isBlocked && {
					sessions: { deleteMany: {} },
					pushSubscriptions: { deleteMany: {} }
				}),
				...(isVerified !== undefined &&
					user.channel && { channel: { update: { isVerified } } })
			},
			select: ADMIN_USER_SELECT
		})
	}
}
