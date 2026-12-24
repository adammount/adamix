import { asRole, expect, test } from '../support/test'

test.use(asRole('viewer'))

test('keeps the chosen language in the account', async ({ page }) => {
	await page.goto('/my/settings')
	await page.getByRole('combobox', { name: 'Language' }).selectOption('ru')
	await expect(page.getByRole('heading', { name: 'Настройки' })).toBeVisible()

	await page.getByRole('combobox', { name: 'Язык' }).selectOption('en')
	await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

test('turns push notifications on and off', async ({ page }) => {
	await page.addInitScript(() => {
		let subscription: unknown = null
		PushManager.prototype.getSubscription = async () => subscription as PushSubscription | null
		PushManager.prototype.subscribe = async () => {
			const endpoint = 'https://fcm.googleapis.com/fcm/send/e2e'
			const keys = { p256dh: 'e2e-key', auth: 'e2e-auth' }
			subscription = {
				endpoint,
				toJSON: () => ({ endpoint, keys }),
				unsubscribe: async () => (subscription = null)
			}
			return subscription as PushSubscription
		}
	})
	await page.goto('/my/settings')

	const toggle = page.getByRole('switch', { name: /push notifications/i })
	await toggle.click()
	await expect(toggle).toBeChecked()

	await toggle.click()
	await expect(toggle).not.toBeChecked()
})

test('creates a private playlist', async ({ page }) => {
	await page.goto('/my/playlists')
	await page.getByRole('button', { name: 'Create a playlist' }).click()

	const dialog = page.getByRole('dialog')
	await dialog.getByLabel('Title').fill('E2E playlist')
	await dialog.getByRole('checkbox').uncheck()
	await dialog.locator('button[type=submit]').click()

	await expect(page.getByText('E2E playlist').first()).toBeVisible()
})
