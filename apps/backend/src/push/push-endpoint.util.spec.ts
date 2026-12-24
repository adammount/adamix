import { expect, it } from 'vitest'
import { isPushEndpoint } from './push-endpoint.util'

it.each([
	'https://fcm.googleapis.com/fcm/send/abc',
	'https://updates.push.services.mozilla.com/wpush/v2/abc',
	'https://wns2-par02p.notify.windows.com/w/?token=abc',
	'https://web.push.apple.com/abc'
])('accepts a browser push service: %s', endpoint => {
	expect(isPushEndpoint(endpoint)).toBe(true)
})

it.each([
	'http://fcm.googleapis.com/fcm/send/abc',
	'https://localhost/abc',
	'https://169.254.169.254/latest',
	'https://fcm.googleapis.com.evil.dev/abc',
	'https://evilpush.apple.com/abc',
	'https://fcm.googleapis.com:8443/abc',
	'https://fcm.googleapis.com@evil.dev/abc',
	'abc',
	null
])('rejects any other address: %s', endpoint => {
	expect(isPushEndpoint(endpoint)).toBe(false)
})
