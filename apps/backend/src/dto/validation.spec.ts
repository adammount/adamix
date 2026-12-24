import 'reflect-metadata'
import { UpdateUserDto } from '@/user/dto/update-user.dto'
import { UpdateVideoDto } from '@/video/dto/video.dto'
import { ValidationPipe } from '@nestjs/common'
import { describe, expect, it } from 'vitest'
import { PaginationQueryDto } from './pagination.dto'

const pipe = new ValidationPipe({ whitelist: true, transform: true })

describe('request validation', () => {
	it('drops fields that a client must not assign', async () => {
		const dto = await pipe.transform(
			{
				name: 'Test',
				isVerified: true,
				channel: { slug: 'test', isVerified: true }
			},
			{ type: 'body', metatype: UpdateUserDto }
		)

		expect(dto).toEqual({ name: 'Test', channel: { slug: 'test' } })
	})

	it('validates partial updates', async () => {
		const metadata = { type: 'body', metatype: UpdateVideoDto } as const

		await expect(pipe.transform({ title: 'New' }, metadata)).resolves.toEqual({
			title: 'New'
		})
		await expect(pipe.transform({ title: 1 }, metadata)).rejects.toThrow()
	})

	it('limits the page size', async () => {
		const metadata = { type: 'query', metatype: PaginationQueryDto } as const

		await expect(
			pipe.transform({ page: '2', limit: '100' }, metadata)
		).resolves.toMatchObject({ page: 2, limit: 100 })
		await expect(pipe.transform({ limit: '1000' }, metadata)).rejects.toThrow()
	})
})
