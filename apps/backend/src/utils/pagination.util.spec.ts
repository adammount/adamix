import { describe, expect, it } from 'vitest'
import { getPageMeta, getPageRange, splitPageRange } from './pagination.util'

describe('getPageRange', () => {
	it('skips previous pages', () => {
		expect(getPageRange({ page: 3, limit: 10 })).toEqual({ skip: 20, take: 10 })
	})
})

describe('getPageMeta', () => {
	it('rounds total pages up', () => {
		expect(getPageMeta({ page: 1, limit: 10 }, 21)).toEqual({
			page: 1,
			limit: 10,
			totalCount: 21,
			totalPages: 3
		})
	})
})

describe('splitPageRange', () => {
	it('takes the whole page from the primary list', () => {
		expect(splitPageRange({ page: 1, limit: 10 }, 25)).toEqual({
			primary: { skip: 0, take: 10 },
			rest: { skip: 0, take: 0 }
		})
	})

	it('fills the boundary page from both lists', () => {
		expect(splitPageRange({ page: 3, limit: 10 }, 25)).toEqual({
			primary: { skip: 20, take: 5 },
			rest: { skip: 0, take: 5 }
		})
	})

	it('continues the rest list after the primary one ends', () => {
		expect(splitPageRange({ page: 4, limit: 10 }, 25)).toEqual({
			primary: { skip: 25, take: 0 },
			rest: { skip: 5, take: 10 }
		})
	})

	it.each([0, 1, 7, 25, 60])(
		'covers every item exactly once with %i primary items',
		primaryCount => {
			const primary = Array.from({ length: primaryCount }, (_, i) => `p${i}`)
			const rest = Array.from({ length: 60 - primaryCount }, (_, i) => `r${i}`)
			const slice = (items: string[], range: { skip: number; take: number }) =>
				items.slice(range.skip, range.skip + range.take)

			const result = [1, 2, 3, 4, 5, 6].flatMap(page => {
				const range = splitPageRange({ page, limit: 10 }, primaryCount)
				return [...slice(primary, range.primary), ...slice(rest, range.rest)]
			})

			expect(result).toEqual([...primary, ...rest])
		}
	)
})
