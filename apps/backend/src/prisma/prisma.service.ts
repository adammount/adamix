import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { PrismaPg } from '@prisma/adapter-pg'

import { PrismaClient } from '@/generated/prisma'

const PRIVATE_USER_FIELDS = {
	user: {
		password: true,
		email: true,
		verificationToken: true,
		role: true,
		isBlocked: true
	}
} as const

interface IPrismaServiceOptions {
	adapter: PrismaPg
	omit: typeof PRIVATE_USER_FIELDS
}

@Injectable()
export class PrismaService
	extends PrismaClient<IPrismaServiceOptions>
	implements OnModuleInit, OnModuleDestroy
{
	constructor() {
		super({
			adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
			omit: PRIVATE_USER_FIELDS
		})
	}

	async onModuleInit() {
		await this.$connect()
	}

	async onModuleDestroy() {
		await this.$disconnect()
	}
}
