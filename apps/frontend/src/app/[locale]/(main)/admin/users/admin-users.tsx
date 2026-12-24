'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { uniqueById } from '@/shared/lib/unique-by-id'
import { useDebouncedValue } from '@/shared/lib/use-debounced-value'
import { AsideSearch } from '@/shared/ui/aside-search'

import { AdminList } from '../admin-list'
import { adminService } from '../admin.service'

import { UserRow } from './user-row'

const LIMIT = 20

export function AdminUsers() {
	const t = useTranslations()
	const [searchTerm, setSearchTerm] = useState('')
	const term = useDebouncedValue(searchTerm.trim())

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.ADMIN_USERS(term),
		queryFn: page => adminService.getUsers({ page, limit: LIMIT, searchTerm: term || undefined })
	})
	const users = uniqueById(pages.flatMap(page => page.users))

	return (
		<div className='flex flex-col gap-[12rem]'>
			<div className='md:w-[320rem]'>
				<AsideSearch
					label={t('admin.search')}
					placeholder={t('admin.searchUsers')}
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</div>
			<AdminList
				query={query}
				isEmpty={!users.length}
				emptyTitle={t('common.nothingFound')}
			>
				{users.map(user => (
					<UserRow
						key={user.id}
						user={user}
					/>
				))}
			</AdminList>
		</div>
	)
}
