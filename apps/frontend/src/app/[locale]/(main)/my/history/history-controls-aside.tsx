import { Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { useFormat } from '@/shared/i18n/use-format'
import { AsidePanel } from '@/shared/ui/aside-panel'
import { AsideSearch } from '@/shared/ui/aside-search'

interface Props {
	count: number
	searchTerm: string
	onSearch: (value: string) => void
	onClear: () => void
	isClearing: boolean
}

export function HistoryControlsAside({ count, searchTerm, onSearch, onClear, isClearing }: Props) {
	const t = useTranslations()
	const format = useFormat()
	return (
		<AsidePanel
			title={t('history.controls')}
			subtitle={`${format.count('videos', count)}`}
		>
			<AsideSearch
				label={t('history.search')}
				placeholder={t('common.searchPlaceholder')}
				value={searchTerm}
				onChange={onSearch}
			/>
			<span className='divider' />
			<button
				type='button'
				onClick={onClear}
				disabled={isClearing || !count}
				className='flex h-[36rem] items-center gap-[12rem] self-start rounded-[24rem] border border-white-15 bg-surface px-[17rem] text-[12rem] text-white-60 backdrop-blur-[8rem] transition-fast hover-desktop:text-white disabled-state md:h-[44rem] md:w-full md:justify-between md:gap-0 md:self-auto md:px-[17rem] md:text-[14rem]'
			>
				<span>{t('history.clear')}</span>
				<Trash2
					className='size-[12rem] shrink-0 md:size-[14rem]'
					aria-hidden='true'
				/>
			</button>
		</AsidePanel>
	)
}
