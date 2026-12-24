import type { Browser } from '@playwright/test'

import { SITE_URL, getStatePath } from '../support/config'
import { asRole, createVideo, expect, test } from '../support/test'

const TITLE = 'Video for moderation'

const openAsGuest = async (browser: Browser, path: string) => {
	const context = await browser.newContext()
	const res = await context.request.get(`${SITE_URL}${path}`)
	await context.close()
	return res.status()
}

test('a viewer reports a video and an admin hides it', async ({ browser }) => {
	const owner = await browser.newContext(asRole('owner'))
	await createVideo(owner.request, TITLE)
	await owner.close()

	const viewer = await browser.newContext(asRole('viewer'))
	const viewerPage = await viewer.newPage()
	await viewerPage.goto(`${SITE_URL}/s?term=${encodeURIComponent(TITLE)}`)
	await viewerPage.getByRole('link', { name: TITLE }).first().click()
	await viewerPage.getByRole('heading', { name: TITLE, level: 1, exact: true }).waitFor()
	const path = new URL(viewerPage.url()).pathname

	await viewerPage.getByRole('button', { name: 'Report', exact: true }).click()
	const dialog = viewerPage.getByRole('dialog')
	await dialog.getByRole('radio', { name: 'Copyright violation' }).check()
	await dialog.getByLabel('Details (optional)').fill('This is my video')
	await dialog.getByRole('button', { name: 'Send' }).click()
	await expect(dialog).toBeHidden()
	await viewer.close()

	const admin = await browser.newContext(asRole('admin'))
	const adminPage = await admin.newPage()
	await adminPage.goto(`${SITE_URL}/`)
	await adminPage.getByRole('link', { name: 'Admin panel' }).click()
	const report = adminPage.getByRole('listitem').filter({ hasText: 'This is my video' })
	await report.getByRole('button', { name: 'Hide the video' }).click()
	await expect(report).toBeHidden()
	await expect.poll(() => openAsGuest(browser, path), { timeout: 20_000 }).toBe(404)

	await adminPage.goto(`${SITE_URL}/admin/videos`)
	await adminPage.getByPlaceholder('Title or author').fill(TITLE)
	const row = adminPage.getByRole('listitem').filter({ hasText: TITLE })
	await expect(row.getByText('Hidden by a moderator')).toBeVisible()
	await row.getByRole('button', { name: 'Show the video' }).click()
	await expect(row.getByText('Hidden by a moderator')).toBeHidden()
	await admin.close()
})

test.describe('admin', () => {
	test.use({ storageState: getStatePath('admin') })

	test('blocks and unblocks a user', async ({ page }) => {
		await page.goto('/admin/users')
		await page.getByPlaceholder('Name, email or channel address').fill('visualdon@test.com')
		const row = page.getByRole('listitem').filter({ hasText: 'visualdon@test.com' })

		await row.getByRole('button', { name: 'Block' }).click()
		await page.getByRole('dialog').getByRole('button', { name: 'Block' }).click()
		await expect(row.getByText('Blocked')).toBeVisible()

		await row.getByRole('button', { name: 'Unblock' }).click()
		await expect(row.getByText('Blocked')).toBeHidden()
	})

	test('adds and deletes a category', async ({ page }) => {
		await page.goto('/admin/categories')
		const form = page.locator('form').last()
		await form.getByLabel('Name').fill('E2E category')
		await form.getByLabel('Address').fill('e2e-category')
		await form.getByRole('button', { name: 'Create' }).click()

		const row = page.locator('li form').first()
		await expect(row.getByLabel('Address')).toHaveValue('e2e-category')
		await row.getByRole('button', { name: 'Delete' }).click()
		await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click()
		await expect(row.getByLabel('Address')).not.toHaveValue('e2e-category')
	})
})

test.describe('viewer', () => {
	test.use({ storageState: getStatePath('viewer') })

	test('cannot open the admin panel', async ({ page }) => {
		await page.goto('/admin')
		await expect(page.getByText('This page is for administrators only')).toBeVisible()
		await expect(page.getByRole('link', { name: 'Admin panel' })).toBeHidden()
	})
})
