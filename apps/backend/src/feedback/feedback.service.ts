import { PrismaService } from '@/prisma/prisma.service'
import { Injectable } from '@nestjs/common'
import { CreateFeedbackDto } from './dto/create-feedback.dto'

@Injectable()
export class FeedbackService {
	constructor(private readonly prisma: PrismaService) {}

	async create({ text }: CreateFeedbackDto, userId?: string) {
		await this.prisma.feedback.create({ data: { text, userId } })
		return true
	}
}
