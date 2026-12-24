'use client'

import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'

import { VideoGrid, videoService } from '@/entities/video'

import { usePaginatedQuery } from '@/shared/api/use-paginated-query'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { PageHeading } from '@/shared/ui/page-heading'

import { SearchFilters, getSearchFilters } from './search-filters'

const LIMIT = 30

export function SearchContent() {
	const t = useTranslations()
	const searchParams = useSearchParams()
	const term = searchParams.get('term')?.trim() ?? ''

	const filters = getSearchFilters(searchParams)

	const { pages, query } = usePaginatedQuery({
		queryKey: QUERY_KEYS.SEARCH(term, filters),
		queryFn: page => videoService.getAll({ ...filters, searchTerm: term, page, limit: LIMIT }),
		enabled: !!term
	})

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>
				{t('catalog.searchFor', { term })}
			</PageHeading>
			<SearchFilters />
			<VideoGrid
				videos={pages.flatMap(({ videos }) => videos)}
				query={query}
				emptyTitle={t('common.nothingFound')}
				emptyDescription={t('common.tryAnotherQuery')}
			/>
		</section>
	)
}
