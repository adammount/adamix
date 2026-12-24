import { afterEach, describe, expect, it, vi } from 'vitest'
import { MailgunEmailProvider } from './mailgun-email.provider'

const provider = new MailgunEmailProvider({
	apiKey: 'key',
	apiUrl: 'https://api.mailgun.net',
	domain: 'mg.example.com',
	from: 'Adamix <no-reply@mg.example.com>'
})
const message = { to: 'user@example.com', subject: 'Hi', html: '<b>1 & 2</b>' }

describe('MailgunEmailProvider', () => {
	afterEach(() => vi.unstubAllGlobals())

	it('posts the message to the domain endpoint', async () => {
		const fetchMock = vi.fn().mockResolvedValue(new Response('{}'))
		vi.stubGlobal('fetch', fetchMock)

		await provider.send(message)

		const [url, init] = fetchMock.mock.calls[0]
		expect(url).toBe('https://api.mailgun.net/v3/mg.example.com/messages')
		expect(init.headers.Authorization).toBe(`Basic ${btoa('api:key')}`)
		expect(Object.fromEntries(init.body)).toEqual({
			from: 'Adamix <no-reply@mg.example.com>',
			...message
		})
	})

	it('throws with the reason when Mailgun rejects the message', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(new Response('Forbidden', { status: 401 }))
		)

		await expect(provider.send(message)).rejects.toThrow(
			'Mailgun responded 401: Forbidden'
		)
	})
})
