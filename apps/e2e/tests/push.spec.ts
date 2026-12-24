import { SITE_URL } from '../support/config'
import { expect, test } from '../support/test'

test('shows a push notification', async ({ page, context }) => {
	await context.grantPermissions(['notifications'], { origin: SITE_URL })
	await page.goto('/')
	await page.evaluate(() => navigator.serviceWorker.ready)

	const session = await context.newCDPSession(page)
	const registration = new Promise<string>(resolve => {
		session.on('ServiceWorker.workerRegistrationUpdated', ({ registrations }) => {
			if (registrations[0]) resolve(registrations[0].registrationId)
		})
	})
	await session.send('ServiceWorker.enable')
	await session.send('ServiceWorker.deliverPushMessage', {
		origin: SITE_URL,
		registrationId: await registration,
		data: JSON.stringify({ title: 'New video', body: 'Look', url: `${SITE_URL}/trending` })
	})

	await expect
		.poll(() =>
			page.evaluate(async () => {
				const worker = await navigator.serviceWorker.ready
				const notifications = await worker.getNotifications()
				return notifications.map(({ title, body }) => ({ title, body }))
			})
		)
		.toEqual([{ title: 'New video', body: 'Look' }])
})
