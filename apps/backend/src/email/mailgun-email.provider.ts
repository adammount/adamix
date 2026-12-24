import type { EmailProvider, IEmailMessage } from './email.provider'

const REQUEST_TIMEOUT_MS = 10000
const ERROR_TEXT_LIMIT = 300

export interface IMailgunOptions {
	apiKey: string
	apiUrl: string
	domain: string
	from: string
}

export class MailgunEmailProvider implements EmailProvider {
	constructor(private readonly options: IMailgunOptions) {}

	async send({ to, subject, html }: IEmailMessage) {
		const { apiKey, apiUrl, domain, from } = this.options
		const credentials = Buffer.from(`api:${apiKey}`).toString('base64')

		const response = await fetch(`${apiUrl}/v3/${domain}/messages`, {
			method: 'POST',
			headers: { Authorization: `Basic ${credentials}` },
			body: new URLSearchParams({ from, to, subject, html }),
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
		})

		if (!response.ok) {
			const text = (await response.text()).slice(0, ERROR_TEXT_LIMIT)
			throw new Error(`Mailgun responded ${response.status}: ${text}`)
		}
	}
}
