import { createTranslator } from 'next-intl'
import { expect, it } from 'vitest'

import en from './messages/en.json'
import ru from './messages/ru.json'

type Tree = { [key: string]: string | Tree }

function getEntries(tree: Tree, prefix = ''): [string, string][] {
	return Object.entries(tree).flatMap(([key, value]) =>
		typeof value === 'string'
			? [[prefix + key, value] as [string, string]]
			: getEntries(value, `${prefix}${key}.`)
	)
}

const getArguments = (message: string) =>
	[...new Set([...message.matchAll(/\{([a-z]\w*)[,}]/g)].map(([, name]) => name))].sort()

it('has the same messages and arguments in both languages', () => {
	const english = new Map(getEntries(en))
	const russian = new Map(getEntries(ru))

	expect([...russian.keys()].sort()).toEqual([...english.keys()].sort())
	for (const [key, message] of english) {
		if (key.startsWith('counts.')) continue
		expect([key, getArguments(russian.get(key) ?? '')]).toEqual([key, getArguments(message)])
	}
})

it.each([
	[1, '1 просмотр'],
	[3, '3 просмотра'],
	[11, '11 просмотров'],
	[1000, '1 тыс. просмотров']
])('declines the Russian word for %i', (count, expected) => {
	const t = createTranslator({ locale: 'ru', messages: ru })
	const value = count < 1000 ? String(count) : '1 тыс.'

	expect(t('counts.views', { value, count })).toBe(expected)
})
