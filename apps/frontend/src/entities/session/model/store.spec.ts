import { expect, it } from 'vitest'

import { endSession, startSession, useSessionStore } from './store'

it('tracks the session lifecycle', () => {
	const user = { id: '1', name: 'Test', email: 'user@test.dev' }

	startSession(user)
	expect(useSessionStore.getState()).toEqual({ user, isLoggedIn: true })

	endSession()
	expect(useSessionStore.getState()).toEqual({ user: null, isLoggedIn: false })
	expect(useSessionStore.getInitialState().isLoggedIn).toBe(false)
})
