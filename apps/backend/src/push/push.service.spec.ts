import type { PrismaService } from '@/prisma/prisma.service'
import { expect, it, vi } from 'vitest'
import type { PushProvider } from './push.provider'
import { PushService } from './push.service'

const MESSAGE = { title: 'Title', body: 'Text', url: 'https://site.dev/v/1' }
const createTarget = (endpoint: string) => ({
	endpoint,
	p256dh: 'k',
	auth: 'a'
})

function createService(publicKey: string | null = 'key') {
	const send = vi.fn().mockResolvedValue('sent')
	const deleteMany = vi.fn()
	const service = new PushService(
		{ pushSubscription: { deleteMany } } as unknown as PrismaService,
		{ publicKey, send } satisfies PushProvider
	)

	return { service, send, deleteMany }
}

it('forgets an expired subscription and still reaches the others', async () => {
	const { service, send, deleteMany } = createService()
	send.mockResolvedValueOnce('expired')
	send.mockRejectedValueOnce(new Error('timeout'))

	await service.send(['one', 'two', 'three'].map(createTarget), MESSAGE)

	expect(send).toHaveBeenCalledTimes(3)
	expect(deleteMany.mock.calls).toEqual([[{ where: { endpoint: 'one' } }]])
})

it('stays silent without keys', async () => {
	const { service, send } = createService(null)

	await service.send([createTarget('one')], MESSAGE)

	expect(send).not.toHaveBeenCalled()
})
