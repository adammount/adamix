const PUSH_HOSTS = [
	'fcm.googleapis.com',
	'push.services.mozilla.com',
	'notify.windows.com',
	'push.apple.com'
]

export function isPushEndpoint(value: unknown): value is string {
	if (typeof value !== 'string' || !URL.canParse(value)) return false

	const { protocol, hostname, port, username } = new URL(value)

	return (
		protocol === 'https:' &&
		!port &&
		!username &&
		PUSH_HOSTS.some(host => hostname === host || hostname.endsWith(`.${host}`))
	)
}
