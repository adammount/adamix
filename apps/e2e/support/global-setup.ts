import { request } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { ACCOUNTS, API_URL, DEMO_PASSWORD, getStatePath } from './config'
import { runSql, startStand, stopStand } from './stand'
import { prepareBucket } from './storage'

async function saveSessions() {
	for (const [role, email] of ACCOUNTS) {
		const context = await request.newContext()
		const res = await context.post(`${API_URL}/auth/login`, {
			data: { email, password: DEMO_PASSWORD }
		})
		if (!res.ok()) throw new Error(`Cannot log in as ${role}: ${await res.text()}`)

		const state = await context.storageState()
		const [session] = state.cookies
		state.cookies.push({ ...session, name: 'isLoggedIn', value: '1', httpOnly: false })

		await mkdir(path.dirname(getStatePath(role)), { recursive: true })
		await writeFile(getStatePath(role), JSON.stringify(state))
		await context.dispose()
	}
}

export default async function globalSetup() {
	stopStand()
	startStand()
	await prepareBucket()

	const [, adminEmail] = ACCOUNTS.find(([role]) => role === 'admin') ?? []
	runSql(`update "user" set role = 'ADMIN' where email = '${adminEmail}'`)

	await saveSessions()
}
