import { SAMPLE_IMAGE, SAMPLE_VIDEO, SITE_URL } from '../support/config'
import { asRole, expect, test } from '../support/test'

test.use(asRole('owner'))

test('uploads a video, hides it and still can watch it', async ({ page, browser }) => {
	const title = `Upload ${Date.now()}`

	await page.goto('/studio/upload')
	await page.locator('input[type=file]').first().setInputFiles(SAMPLE_VIDEO)
	await page.getByLabel('Title').fill(title)
	await page.getByLabel('Description').fill('Description')
	await page.locator('input[type=file]').first().setInputFiles(SAMPLE_IMAGE)
	await page.getByRole('button', { name: 'Save', exact: true }).click({ timeout: 40_000 })

	await expect(page).toHaveURL(`${SITE_URL}/studio`)
	await page.getByRole('button', { name: `Make private: ${title}` }).click()
	await expect(page.getByRole('button', { name: `Make public: ${title}` })).toBeVisible()

	const href = await page.locator(`a[href^="/v/"][title]`).first().getAttribute('href')
	await page.goto(`${href}`)
	await expect(page.getByRole('heading', { name: title })).toBeVisible()

	const guest = await browser.newContext()
	const res = await guest.request.get(`${SITE_URL}${href}`)
	expect(res.status()).toBe(404)
	await guest.close()
})
