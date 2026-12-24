import axios, {
	type AxiosResponse,
	type CreateAxiosDefaults,
	type InternalAxiosRequestConfig
} from 'axios'

import { API_BASE_URL } from '../config/site'
import type { AppLocale } from '../i18n/routing'

interface IRetryableConfig extends InternalAxiosRequestConfig {
	isRetry?: boolean
}

const options: CreateAxiosDefaults = {
	baseURL: API_BASE_URL,
	headers: {
		'Content-Type': 'application/json'
	},
	withCredentials: true
}

export const axiosClassic = axios.create(options)

export const instance = axios.create(options)

export function getData<T>(response: AxiosResponse<T>) {
	return response.data
}

export function isUnauthorizedError(error: unknown) {
	return axios.isAxiosError(error) && error.response?.status === 401
}

export function setApiLocale(locale: AppLocale) {
	for (const client of [axiosClassic, instance]) client.defaults.headers['Accept-Language'] = locale
}

let handleSessionExpired = () => {}

export function setSessionExpiredHandler(handler: () => void) {
	handleSessionExpired = handler
}

let refreshRequest: Promise<AxiosResponse> | null = null

export function refreshSession<T>(): Promise<AxiosResponse<T>> {
	refreshRequest ??= axiosClassic.post('/auth/access-token').finally(() => {
		refreshRequest = null
	})

	return refreshRequest
}

instance.interceptors.response.use(undefined, async error => {
	const config: IRetryableConfig | undefined = error.config

	if (!isUnauthorizedError(error) || !config || config.isRetry) throw error

	try {
		await refreshSession()
	} catch (refreshError) {
		if (isUnauthorizedError(refreshError)) handleSessionExpired()
		throw error
	}

	return instance.request({ ...config, isRetry: true } as IRetryableConfig)
})

export function nullIfNotFound(error: unknown) {
	if (axios.isAxiosError(error) && error.response?.status === 404) return null
	throw error
}
