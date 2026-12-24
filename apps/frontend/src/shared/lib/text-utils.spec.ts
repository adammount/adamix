import { describe, expect, it } from 'vitest'

import { getSafeHref } from './get-safe-href'
import { processHtmlContent } from './process-html-content'
import { serializeJsonLd } from './serialize-json-ld'
import { stripHtmlWithBreak } from './strip-html'
import { transformCount } from './transform-count'
import { transformDuration } from './transform-duration'

describe('transformCount', () => {
	it.each([
		[0, '0'],
		[999, '999'],
		[1000, '1K'],
		[1500, '1.5K'],
		[2_000_000, '2M'],
		[1_200_000_000, '1.2B']
	])('formats %i as %s', (count, expected) => {
		expect(transformCount(count, 'en')).toBe(expected)
	})

	it('uses Russian units and a decimal comma', () => {
		expect(transformCount(1500, 'ru')).toBe('1,5 тыс.')
		expect(transformCount(2_000_000, 'ru')).toBe('2 млн')
	})
})

describe('transformDuration', () => {
	it.each([
		[-1, '00:00'],
		[65.9, '01:05'],
		[3661, '1:01:01']
	])('formats %d as %s', (seconds, expected) => {
		expect(transformDuration(seconds)).toBe(expected)
	})
})

describe('processHtmlContent', () => {
	it('keeps the first paragraphs', () => {
		expect(processHtmlContent('<p>1</p><p>2</p><p>3</p>', 2)).toEqual({
			preview: '<p>1</p><p>2</p>',
			hasMore: true
		})
		expect(processHtmlContent('<p>1</p>\n', 1)).toEqual({ preview: '<p>1</p>', hasMore: false })
	})

	it('cuts long plain text', () => {
		const { preview, hasMore } = processHtmlContent('a'.repeat(151), 1)

		expect(preview).toBe(`${'a'.repeat(150)}...`)
		expect(hasMore).toBe(true)
	})
})

describe('stripHtmlWithBreak', () => {
	it('turns paragraphs into blank lines', () => {
		expect(stripHtmlWithBreak('<p>a<br>b</p><p>c</p>')).toBe('a\nb\n\nc')
	})
})

describe('getSafeHref', () => {
	it('drops links that can run code', () => {
		expect(getSafeHref('javascript:alert(1)')).toBeUndefined()
		expect(getSafeHref('data:text/html,x')).toBeUndefined()
		expect(getSafeHref('https://site.dev/')).toBe('https://site.dev/')
	})
})

describe('serializeJsonLd', () => {
	it('cannot close the script tag', () => {
		const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' })

		expect(json).not.toContain('<')
		expect(JSON.parse(json).name).toBe('</script><script>alert(1)</script>')
	})
})
