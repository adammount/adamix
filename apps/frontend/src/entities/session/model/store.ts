import Cookies from 'js-cookie'
import { create } from 'zustand'

import { SESSION_HINT_COOKIE, SESSION_HINT_DAYS } from '@/shared/config/session-hint'

export interface ISessionUser {
	id: string
	name?: string | null
	email: string
}

interface ISessionState {
	user: ISessionUser | null
	isLoggedIn: boolean
}

export const useSessionStore = create<ISessionState>(() => ({ user: null, isLoggedIn: false }))

if (typeof window !== 'undefined' && Cookies.get(SESSION_HINT_COOKIE)) {
	useSessionStore.setState({ isLoggedIn: true })
}

export function startSession(user: ISessionUser) {
	Cookies.set(SESSION_HINT_COOKIE, '1', { expires: SESSION_HINT_DAYS, sameSite: 'lax' })
	useSessionStore.setState({ user, isLoggedIn: true })
}

export function endSession() {
	Cookies.remove(SESSION_HINT_COOKIE)
	useSessionStore.setState({ user: null, isLoggedIn: false })
}
