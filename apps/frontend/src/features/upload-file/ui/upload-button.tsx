import { UploadCloud } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { FileInput } from './file-input'

interface Props {
	label: string
	isLoading: boolean
	onSelect: (file: File) => void
	errorId?: string
}

export function UploadButton({ label, isLoading, onSelect, errorId }: Props) {
	const t = useTranslations()
	return (
		<label className='transition-base focus-ring-within relative flex h-[36rem] w-max cursor-pointer items-center gap-[8rem] rounded-[24rem] border border-white-15 bg-surface px-[17rem] text-[12rem] text-white backdrop-blur-[8rem] hover-desktop:bg-surface-hover md:px-[21rem] md:text-[14rem]'>
			<UploadCloud
				className='size-[14rem] md:size-[16rem]'
				aria-hidden='true'
			/>
			{isLoading ? t('common.uploading') : t('common.upload')}
			<span className='sr-only'>{label}</span>
			<FileInput
				accept='image/jpeg,image/png,image/webp'
				disabled={isLoading}
				onSelect={onSelect}
				aria-invalid={!!errorId}
				aria-describedby={errorId}
			/>
		</label>
	)
}
