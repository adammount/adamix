import { pushService } from '../api/push.service'

async function getRegistration() {
	if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return null
	if (!('PushManager' in window)) return null

	return (await navigator.serviceWorker.getRegistration()) ?? null
}

async function saveSubscription(subscription: PushSubscription) {
	const { keys } = subscription.toJSON()
	await pushService.subscribe({
		endpoint: subscription.endpoint,
		p256dh: keys?.p256dh ?? '',
		auth: keys?.auth ?? ''
	})
}

export async function getPushState() {
	const registration = await getRegistration()
	if (!registration) return { isSupported: false, isEnabled: false }

	const subscription = await registration.pushManager.getSubscription()
	if (subscription) await saveSubscription(subscription)

	return { isSupported: true, isEnabled: !!subscription }
}

export async function enablePush(publicKey: string) {
	const registration = await getRegistration()
	if (!registration) throw new Error('Push is not supported')

	const subscription = await registration.pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey: publicKey
	})
	await saveSubscription(subscription)
}

export async function disablePush() {
	const registration = await getRegistration()
	const subscription = await registration?.pushManager.getSubscription()
	if (!subscription) return

	await pushService.unsubscribe(subscription.endpoint).finally(() => subscription.unsubscribe())
}
