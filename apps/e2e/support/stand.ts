import { execFileSync } from 'node:child_process'
import { createECDH } from 'node:crypto'
import path from 'node:path'

import { REPO_DIR } from './config'

const COMPOSE = ['compose', '-f', path.join(REPO_DIR, 'docker-compose.e2e.yml')]

function createVapidKeys() {
	const keys = createECDH('prime256v1')
	keys.generateKeys()

	return {
		VAPID_PUBLIC_KEY: keys.getPublicKey('base64url'),
		VAPID_PRIVATE_KEY: keys.getPrivateKey('base64url')
	}
}

function compose(args: string[], input?: string) {
	return execFileSync('docker', [...COMPOSE, ...args], {
		env: { ...process.env, ...createVapidKeys() },
		input,
		encoding: 'utf8',
		stdio: ['pipe', 'pipe', 'inherit']
	})
}

export function startStand() {
	compose(['up', '-d', '--build', '--wait'])
}

export function stopStand() {
	compose(['down', '--volumes'])
}

export function runSql(sql: string) {
	const psql = ['psql', '-v', 'ON_ERROR_STOP=1', '-U', 'e2e', '-d', 'e2e', '-tA']
	return compose(['exec', '-T', 'db', ...psql], sql).trim()
}
