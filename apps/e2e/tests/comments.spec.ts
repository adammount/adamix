import { asRole, expect, test } from '../support/test'

test.use(asRole('viewer'))

test('comments and replies', async ({ page, demoVideo }, { project }) => {
	const id = `${project.name} ${Date.now()}`
	const comment = `Comment from ${id}`
	const reply = `Reply from ${id}, long enough to wrap onto the second line`

	await page.goto(`/v/${demoVideo.publicId}`)
	await page.getByLabel('Add a comment').fill(comment)
	await page.getByRole('button', { name: 'Comment', exact: true }).click()

	const item = page.getByRole('listitem').filter({ hasText: comment }).last()
	await item.getByRole('button', { name: 'Reply' }).click()
	await page.getByLabel('Write a reply').fill(reply)
	await page
		.locator('form')
		.filter({ has: page.getByLabel('Write a reply') })
		.getByRole('button', { name: 'Reply' })
		.click()

	const text = page.getByText(reply)
	await expect(text).toBeVisible()
	expect((await text.boundingBox())?.width).toBeGreaterThan(180)
})
