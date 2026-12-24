import { getData, instance } from '@/shared/api/axios'

import type { IFileResponse, IProcessingStatus, UploadFolder } from '../model/file.types'

class FileService {
	private _UPLOAD_FILE = '/upload-file'

	upload(file: File, folder: UploadFolder) {
		const formData = new FormData()
		formData.append('file', file)

		return instance
			.post<IFileResponse>(this._UPLOAD_FILE, formData, {
				params: { folder },
				headers: { 'Content-Type': 'multipart/form-data' }
			})
			.then(getData)
	}

	getProcessingStatus(fileName: string) {
		return instance.get<IProcessingStatus>(`${this._UPLOAD_FILE}/status/${fileName}`).then(getData)
	}
}

export const fileService = new FileService()
