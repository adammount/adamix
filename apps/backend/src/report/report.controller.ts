import { Auth } from '@/auth/decorators/auth.decorator'
import { CurrentUser } from '@/user/decorators/user.decorator'
import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common'
import { Throttle, ThrottlerGuard } from '@nestjs/throttler'
import { CreateReportDto } from './dto/create-report.dto'
import { ReportService } from './report.service'

@Controller('reports')
export class ReportController {
	constructor(private readonly reportService: ReportService) {}

	@Post()
	@HttpCode(200)
	@UseGuards(ThrottlerGuard)
	@Throttle({ default: { limit: 10, ttl: 60_000 } })
	@Auth()
	create(@CurrentUser('id') userId: string, @Body() dto: CreateReportDto) {
		return this.reportService.create(userId, dto)
	}
}
