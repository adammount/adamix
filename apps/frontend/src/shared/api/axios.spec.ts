import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { axiosClassic, instance, setSessionExpiredHandler } from './axios'

function respond(config: InternalAxiosRequestConfig, status: number, data: unknown = null) {
	const response: AxiosResponse = { config, status, data, statusText: '', headers: {} }

	return status < 400
		? Promise.resolve(response)
		: Promise.reject(new AxiosError('failed', undefined, config, null, response))
}

describe('session refresh', () => {
	const refresh = vi.fn()
	const handleExpired = vi.fn()
	let isAccessValid: boolean

	beforeEach(() => {
		vi.resetAllMocks()
		isAccessValid = false
		setSessionExpiredHandler(handleExpired)

		axiosClassic.defaults.adapter = config => refresh(config)
		instance.defaults.adapter = config =>
			respond(config, isAccessValid ? 200 : 401, { url: config.url, body: config.data })
	})

	it('refreshes once for parallel requests and repeats them', async () => {
		refresh.mockImplementation(async config => {
			await new Promise(resolve => setTimeout(resolve, 5))
			isAccessValid = true
			return respond(config, 200)
		})

		const [first, second] = await Promise.all([
			instance.get('/a'),
			instance.post('/b', { text: 'hi' })
		])

		expect(refresh).toHaveBeenCalledTimes(1)
		expect(first.data.url).toBe('/a')
		expect(JSON.parse(second.data.body)).toEqual({ text: 'hi' })
	})

	it('ends the session when the refresh token is rejected', async () => {
		refresh.mockImplementation(config => respond(config, 401))

		await expect(instance.get('/a')).rejects.toMatchObject({ response: { status: 401 } })
		expect(handleExpired).toHaveBeenCalledTimes(1)
	})

	it('keeps the session when the server is unavailable', async () => {
		refresh.mockImplementation(config => respond(config, 503))

		await expect(instance.get('/a')).rejects.toMatchObject({ response: { status: 401 } })
		expect(handleExpired).not.toHaveBeenCalled()
	})

	it('does not retry forever', async () => {
		refresh.mockImplementation(config => respond(config, 200))

		await expect(instance.get('/a')).rejects.toMatchObject({ response: { status: 401 } })
		expect(refresh).toHaveBeenCalledTimes(1)
	})
})
