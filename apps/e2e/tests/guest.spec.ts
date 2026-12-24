import { SITE_URL } from '../support/config'
import { expect, test } from '../support/test'

test('watches a video', async ({ page, demoVideo }) => {
	await page.goto(`/v/${demoVideo.publicId}`)
	await expect(page.getByRole('heading', { name: demoVideo.title })).toBeVisible()

	await page.getByRole('button', { name: 'Play', exact: true }).first().click()

	await expect
		.poll(() =>
			page.evaluate(() => document.querySelector<HTMLVideoElement>('video[src]')?.currentTime ?? 0)
		)
		.toBeGreaterThan(0.3)
})

test('finds a video by its title', async ({ page, demoVideo }) => {
	await page.goto(`/s?term=${encodeURIComponent(demoVideo.title)}`)

	await expect(page.getByText(demoVideo.title).first()).toBeVisible()
})

test('switches the language and keeps it', async ({ page, isMobile }) => {
	const openMenu = async (name: string) => {
		if (isMobile) await page.getByRole('button', { name }).click()
	}

	await page.goto('/')
	await expect(page.locator('html')).toHaveAttribute('lang', 'en')

	await openMenu('Open menu')
	await page.getByRole('button', { name: 'Русский' }).click()
	await expect(page.locator('html')).toHaveAttribute('lang', 'ru')

	await page.goto('/trending')
	await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
	await expect(page).toHaveURL(`${SITE_URL}/trending`)
	await openMenu('Открыть меню')
	await expect(page.getByRole('button', { name: 'English' })).toBeVisible()
})

test('takes the language from the browser', async ({ browser }) => {
	const context = await browser.newContext({ locale: 'ru-RU' })
	const page = await context.newPage()

	await page.goto(SITE_URL)

	await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
	await context.close()
})

test('cannot open private pages', async ({ page }) => {
	for (const path of ['/admin', '/studio', '/my/settings']) {
		await page.goto(path)
		await expect(page).toHaveURL(/\/auth$/)
	}
})

test('sees the not found page', async ({ page }) => {
	const res = await page.goto('/v/unknown-id')

	expect(res?.status()).toBe(404)
	await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
})
