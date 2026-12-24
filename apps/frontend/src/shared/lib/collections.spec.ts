import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'

import { PAGE } from '../config/public-page'

import { groupByDay } from './group-by-day'
import { getRelativeDay } from './transform-date'
import { uniqueById } from './unique-by-id'

describe('uniqueById', () => {
	it('keeps one item per id in the original order', () => {
		expect(uniqueById([{ id: 'a' }, { id: 'b' }, { id: 'a' }]).map(({ id }) => id)).toEqual([
			'a',
			'b'
		])
	})
})

describe('groupByDay', () => {
	it('groups neighbours of the same day', () => {
		const dates = [dayjs(), dayjs().subtract(1, 'day'), dayjs().subtract(1, 'day')].map(date =>
			date.toISOString()
		)

		const groups = groupByDay(dates, date => date)

		expect(groups.map(({ date, items }) => [getRelativeDay(date), items.length])).toEqual([
			['today', 1],
			['yesterday', 2]
		])
	})
})

describe('PAGE.SEARCH', () => {
	it('escapes the search term', () => {
		expect(PAGE.SEARCH('c# & react?')).toBe('/s?term=c%23%20%26%20react%3F')
	})
})
