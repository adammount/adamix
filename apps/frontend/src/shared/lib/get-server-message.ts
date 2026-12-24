import axios from 'axios'

export function getServerMessage(error: unknown) {
	if (!axios.isAxiosError(error)) return null

	const message = error.response?.data?.message

	if (Array.isArray(message)) return message.join(', ')
	return typeof message === 'string' && message ? message : null
}
