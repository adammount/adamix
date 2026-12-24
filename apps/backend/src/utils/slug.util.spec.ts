import { describe, expect, it } from 'vitest'
import { generateUniqueSlug, slugifyEmail } from './slug.util'

describe('slugifyEmail', () => {
	it.each([
		['John.Doe@mail.com', 'john-doe'],
		['a..b__c@mail.com', 'a-b-c'],
		['-x-@mail.com', 'x'],
		['...@mail.com', 'channel']
	])('turns %s into %s', (email, slug) => {
		expect(slugifyEmail(email)).toBe(slug)
	})
})

describe('generateUniqueSlug', () => {
	it('appends the first free number', async () => {
		const taken = ['john', 'john-1']

		await expect(
			generateUniqueSlug('john', slug => Promise.resolve(taken.includes(slug)))
		).resolves.toBe('john-2')
	})
})
