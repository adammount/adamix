import { axiosClassic, instance, isUnauthorizedError, refreshSession } from '@/shared/api/axios'

import type { IAuthData } from '../model/auth-form.types'
import { type ISessionUser, endSession, startSession, useSessionStore } from '../model/store'

interface IAuthResponse {
	user: ISessionUser
}

class AuthService {
	private _AUTH = '/auth'

	async main(type: 'login' | 'register', data: IAuthData, recaptchaToken?: string | null) {
		const response = await axiosClassic.post<IAuthResponse>(`${this._AUTH}/${type}`, data, {
			headers: { recaptcha: recaptchaToken }
		})

		startSession(response.data.user)
	}

	async initializeAuth() {
		const { user, isLoggedIn } = useSessionStore.getState()
		if (user || !isLoggedIn) return

		try {
			const response = await refreshSession<IAuthResponse>()
			startSession(response.data.user)
		} catch (error) {
			if (isUnauthorizedError(error)) endSession()
		}
	}

	forgotPassword(email: string, recaptchaToken?: string | null) {
		return axiosClassic.post(
			`${this._AUTH}/forgot-password`,
			{ email },
			{ headers: { recaptcha: recaptchaToken } }
		)
	}

	resetPassword(token: string, password: string) {
		return axiosClassic.post(`${this._AUTH}/reset-password`, { token, password })
	}

	resendVerification() {
		return instance.post(`${this._AUTH}/resend-verification`)
	}

	async logout() {
		await axiosClassic.post(`${this._AUTH}/logout`)
		endSession()
	}
}

export const authService = new AuthService()
