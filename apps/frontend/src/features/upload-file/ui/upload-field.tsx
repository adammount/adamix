import { useId } from 'react'

import { FieldError } from '@/shared/ui/field-error'

import type { UploadFolder } from '../model/file.types'
import { useUpload } from '../model/use-upload'

import { ImagePreview } from './image-preview'
import { UploadButton } from './upload-button'

interface Props {
	label: string
	folder: UploadFolder
	value?: string
	onChange: (url: string) => void
	error?: string
	overlay?: string
	sizePreview?: [number, number]
}

export function UploadField({
	label,
	folder,
	value,
	onChange,
	error,
	overlay,
	sizePreview
}: Props) {
	const errorId = useId()
	const { isLoading, uploadFile } = useUpload({ folder, onSuccess: ({ url }) => onChange(url) })

	return (
		<div className='flex flex-col gap-[12rem]'>
			<span className='field-label'>{label}</span>
			<UploadButton
				label={label}
				isLoading={isLoading}
				onSelect={uploadFile}
				errorId={error ? errorId : undefined}
			/>
			<FieldError
				id={errorId}
				message={error}
			/>
			<ImagePreview
				isLoading={isLoading}
				overlay={overlay}
				value={value}
				sizePreview={sizePreview}
			/>
		</div>
	)
}
