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

import { VideoAdminRow } from './video-admin-row'

const LIMIT = 20

export function AdminVideos() {
	const t = useTranslations()
	const [searchTerm, setSearchTerm] = useState('')
	const term = useDebouncedValue(searchTerm.trim())

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.ADMIN_VIDEOS(term),
		queryFn: page => adminService.getVideos({ page, limit: LIMIT, searchTerm: term || undefined })
	})
	const videos = uniqueById(pages.flatMap(page => page.videos))

	return (
		<div className='flex flex-col gap-[12rem]'>
			<div className='md:w-[320rem]'>
				<AsideSearch
					label={t('admin.search')}
					placeholder={t('admin.searchVideos')}
					value={searchTerm}
					onChange={setSearchTerm}
				/>
			</div>
			<AdminList
				query={query}
				isEmpty={!videos.length}
				emptyTitle={t('common.nothingFound')}
			>
				{videos.map(video => (
					<VideoAdminRow
						key={video.id}
						video={video}
					/>
				))}
			</AdminList>
		</div>
	)
}
