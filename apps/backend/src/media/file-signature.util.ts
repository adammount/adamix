import { open } from 'fs/promises'

const HEADER_LENGTH = 12

export function matchesSignature(header: Buffer, mimetype: string): boolean {
	if (header.length < HEADER_LENGTH) return false

	switch (mimetype) {
		case 'image/jpeg':
		case 'image/jpg':
			return header.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))
		case 'image/png':
			return header.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
		case 'image/webp':
			return (
				header.toString('ascii', 0, 4) === 'RIFF' &&
				header.toString('ascii', 8, 12) === 'WEBP'
			)
		case 'video/mp4':
		case 'video/quicktime':
			return header.toString('ascii', 4, 8) === 'ftyp'
		case 'video/webm':
		case 'video/x-matroska':
			return header.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
		default:
			return false
	}
}

export async function readFileHeader(filePath: string) {
	const file = await open(filePath, 'r')

	try {
		const { buffer, bytesRead } = await file.read(
			Buffer.alloc(HEADER_LENGTH),
			0,
			HEADER_LENGTH,
			0
		)
		return buffer.subarray(0, bytesRead)
	} finally {
		await file.close()
	}
}
