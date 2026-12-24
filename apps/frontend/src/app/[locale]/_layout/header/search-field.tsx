'use client'

import { useQuery } from '@tanstack/react-query'
import cn from 'clsx'
import { Search } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FocusEvent, type SubmitEvent, useState } from 'react'

import { videoService } from '@/entities/video'

import { PAGE } from '@/shared/config/public-page'
import { QUERY_KEYS } from '@/shared/config/query-keys'
import { useDebouncedValue } from '@/shared/lib/use-debounced-value'
import { useOutside } from '@/shared/lib/use-outside'

const MIN_TERM_LENGTH = 2
const SUGGESTIONS_LIMIT = 5

export function SearchField() {
	const t = useTranslations()
	const router = useRouter()
	const { ref, isShow, setIsShow } = useOutside<HTMLFormElement>()

	const [searchTerm, setSearchTerm] = useState('')
	const term = searchTerm.trim()
	const debouncedTerm = useDebouncedValue(term)

	const { data } = useQuery({
		queryKey: QUERY_KEYS.SEARCH_SUGGESTIONS(debouncedTerm),
		queryFn: () =>
			videoService.getAll({ searchTerm: debouncedTerm, page: 1, limit: SUGGESTIONS_LIMIT }),
		enabled: debouncedTerm.length >= MIN_TERM_LENGTH
	})

	const suggestions = data?.videos ?? []
	const isOpen = isShow && term.length >= MIN_TERM_LENGTH && suggestions.length > 0

	const handleChange = (value: string) => {
		setSearchTerm(value)
		setIsShow(true)
	}

	const handleSubmit = (event: SubmitEvent) => {
		event.preventDefault()
		if (!term) return

		router.push(PAGE.SEARCH(term))
		setIsShow(false)
	}

	const handleBlur = (event: FocusEvent<HTMLFormElement>) => {
		if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsShow(false)
	}

	return (
		<form
			ref={ref}
			role='search'
			onSubmit={handleSubmit}
			onBlur={handleBlur}
			className='relative min-w-0 max-w-[200rem] flex-1 md:w-[300rem] md:max-w-none md:flex-none'
		>
			<div
				className={cn(
					'transition-base flex h-[36rem] items-center justify-between gap-[8rem] border border-white-15 bg-field px-[14rem] backdrop-blur-[16rem] focus-within:border-accent md:h-[44rem] md:px-[12rem]',
					isOpen ? 'rounded-t-[24rem]' : 'rounded-[40rem]'
				)}
			>
				<input
					type='search'
					aria-label={t('layout.searchVideos')}
					placeholder={t('common.searchPlaceholder')}
					className='h-full w-full bg-transparent text-[13rem] leading-none text-white outline-none placeholder:text-white-60 md:text-[14rem]'
					value={searchTerm}
					onChange={event => handleChange(event.target.value)}
					onFocus={() => setIsShow(true)}
				/>
				<button
					type='submit'
					aria-label={t('nav.search')}
					className='shrink-0 text-white-60 transition-fast hover-desktop:text-white'
				>
					<Search
						className='size-[16rem] md:size-[14rem]'
						aria-hidden='true'
					/>
				</button>
			</div>

			{isOpen && (
				<ul
					aria-label={t('layout.suggestions')}
					className='animate-fade-in absolute left-0 top-full z-20 w-full overflow-hidden rounded-b-[24rem] border-x border-b border-white-15 bg-raised/95 backdrop-blur-[16rem]'
				>
					{suggestions.map(video => (
						<li key={video.id}>
							<Link
								href={PAGE.VIDEO(video.publicId)}
								onClick={() => setIsShow(false)}
								className='flex h-[38rem] items-center gap-[8rem] px-[14rem] transition-fast hover-desktop:bg-surface-hover md:h-[32rem] md:gap-[6rem] md:px-[12rem]'
							>
								<Search
									className='size-[12rem] shrink-0 text-white-60 md:size-[10rem]'
									aria-hidden='true'
								/>
								<span className='line-clamp-1 text-[12rem] text-white-60'>{video.title}</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</form>
	)
}
