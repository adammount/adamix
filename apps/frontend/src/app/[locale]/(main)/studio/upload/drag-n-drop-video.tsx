import { Upload } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { type DragEvent, useState } from 'react'
import { toast } from 'react-hot-toast'
import { twMerge } from 'tailwind-merge'

import { FileInput, type IFileResponse, useUpload } from '@/features/upload-file'

interface Props {
	onUploaded: (response: IFileResponse, title: string) => void
}

const MAX_VIDEO_SIZE = 3 * 1024 * 1024 * 1024
const ACCEPTED_TYPES = 'video/mp4,video/quicktime,video/webm,video/x-matroska,.mkv'

export function DragNDropVideo({ onUploaded }: Props) {
	const t = useTranslations()
	const [isDragging, setIsDragging] = useState(false)

	const { uploadFile, isLoading } = useUpload({
		maxFileSize: MAX_VIDEO_SIZE,
		folder: 'videos',
		onSuccess(response, file) {
			onUploaded(response, file.name.replace(/\.[^.]+$/, ''))
			toast.success(t('upload.uploaded'))
		}
	})

	const handleDragOver = (event: DragEvent) => {
		event.preventDefault()
		setIsDragging(true)
	}

	const handleDrop = (event: DragEvent) => {
		event.preventDefault()
		setIsDragging(false)

		const file = event.dataTransfer.files[0]
		if (file) uploadFile(file)
	}

	if (isLoading)
		return (
			<div
				role='status'
				className='animate-fade-in flex h-[228rem] flex-col items-center justify-center rounded-[20rem] border-2 border-dashed border-accent bg-black-60'
			>
				<p className='text-[14rem] text-white-60'>{t('common.uploading')}</p>
			</div>
		)

	return (
		<label
			className={twMerge(
				'focus-ring-within relative flex cursor-pointer flex-col items-center justify-center gap-[16rem] rounded-[16rem] border-2 border-dashed border-accent bg-black-60 px-[2rem] py-[42rem] transition-base md:rounded-[20rem] md:p-[42rem]',
				isDragging && 'bg-surface'
			)}
			onDragOver={handleDragOver}
			onDragLeave={() => setIsDragging(false)}
			onDrop={handleDrop}
		>
			<Upload
				className='size-[24rem] text-accent md:size-[36rem]'
				aria-hidden='true'
			/>
			<span className='text-center text-[12rem] text-white md:text-[14rem]'>
				{isDragging ? t('upload.dropHere') : t('upload.dragHint')}
			</span>
			<span className='flex h-[28rem] items-center rounded-[8rem] bg-white px-[16rem] text-[12rem] !text-bg md:h-auto md:rounded-[12rem] md:px-[24rem] md:py-[10rem] md:text-[14rem]'>
				{t('upload.select')}
			</span>
			<FileInput
				accept={ACCEPTED_TYPES}
				onSelect={uploadFile}
			/>
		</label>
	)
}
