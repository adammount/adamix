export const STORAGE_PROVIDER = Symbol('STORAGE_PROVIDER')

export interface IStoredFile {
	key: string
	sourcePath: string
	contentType: string
	isPublic: boolean
}

export interface IStoredFileInfo {
	key: string
	lastModified: Date | null
}

export interface StorageProvider {
	save(file: IStoredFile): Promise<void>
	delete(key: string): Promise<void>
	exists(key: string): Promise<boolean>
	list(): Promise<IStoredFileInfo[]>
	download(key: string, targetPath: string): Promise<void>
	abortUnfinishedUploads(startedBefore: Date): Promise<number>
	getPublicUrl(key: string): string
	getSignedUrl(key: string, downloadName?: string): Promise<string>
}
