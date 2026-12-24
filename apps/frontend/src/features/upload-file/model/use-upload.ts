import { useMutation } from '@tanstack/react-query'
import { useTranslations } from 'next-intl'
import { toast } from 'react-hot-toast'

import { useErrorMessage } from '@/shared/i18n/use-error-message'

import { fileService } from '../api/file.service'
import { getSizeLimit } from '../lib/get-size-limit'

import type { IFileResponse, UploadFolder } from './file.types'

const DEFAULT_MAX_FILE_SIZE = 2 * 1024 * 1024

interface Props {
	folder: UploadFolder
	onSuccess: (response: IFileResponse, file: File) => void
	maxFileSize?: number
}

export function useUpload({ folder, onSuccess, maxFileSize = DEFAULT_MAX_FILE_SIZE }: Props) {
	const t = useTranslations()
	const getErrorMessage = useErrorMessage()
	const { mutate, isPending } = useMutation({
		mutationKey: ['upload file', folder],
		mutationFn: (file: File) => fileService.upload(file, folder),
		retry: false,
		onSuccess,
		onError(error) {
			toast.error(getErrorMessage(error, t('errors.uploadFailed')))
		}
	})

	const uploadFile = (file: File) => {
		if (file.size > maxFileSize) toast.error(t('errors.fileTooBig', getSizeLimit(maxFileSize)))
		else mutate(file)
	}

	return { uploadFile, isLoading: isPending }
}
