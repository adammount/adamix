import type { Page } from '@playwright/test'

import { MAIL_URL, SITE_URL } from '../support/config'
import { expect, test } from '../support/test'

const RECAPTCHA_STUB = `
	window.grecaptcha = {
		render: () => 0,
		getResponse: () => 'e2e',
		reset: () => {}
	}
	setTimeout(() => window.onloadcallback())
`

async function fillAuthForm(page: Page, email: string, password: string) {
	await page.getByLabel('Email').fill(email)
	await page.getByLabel('Password', { exact: true }).fill(password)
}

test.beforeEach(({ page }) =>
	page.route(/\/recaptcha\/api\.js/, route =>
		route.fulfill({ contentType: 'text/javascript', body: RECAPTCHA_STUB })
	)
)

test('registers, confirms the email, logs out and logs in', async ({ page, request }) => {
	const email = `new-${Date.now()}@example.com`
	const password = 'secret-password'

	await page.goto('/auth')
	await page.getByRole('button', { name: 'Register' }).first().click()
	await fillAuthForm(page, email, password)
	await page.getByLabel('Password confirmation').fill(password)
	await page.locator('button[type=submit]').click()
	await expect(page).toHaveURL(`${SITE_URL}/`)

	let messageId = ''
	await expect
		.poll(async () => {
			const res = await request.get(`${MAIL_URL}/search?query=to:${email}`)
			const { messages } = (await res.json()) as { messages: { ID: string }[] }
			messageId = messages[0]?.ID ?? ''
			return messageId
		})
		.not.toBe('')
	const message = (await (await request.get(`${MAIL_URL}/message/${messageId}`)).json()) as {
		Subject: string
		HTML: string
	}
	expect(message.Subject).toBe('Confirm your email')

	const link = message.HTML.match(/href="([^"]*verify-email[^"]*)"/)?.[1] ?? ''
	await page.goto(link.replaceAll('&amp;', '&'))
	await expect(page).toHaveURL(`${SITE_URL}/verified`)

	await page.goto('/')
	await page.getByRole('button', { name: 'Logout' }).click()
	await expect(page.getByRole('button', { name: 'Logout' })).toBeHidden()

	await page.goto('/auth')
	await fillAuthForm(page, email, password)
	await page.locator('button[type=submit]').click()
	await expect(page).toHaveURL(`${SITE_URL}/`)
	await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible()
})
