import { BadRequestException, Injectable, Logger } from '@nestjs/common'
import sharp from 'sharp'

const WEBP_QUALITY = 80

@Injectable()
export class ImageService {
	private readonly logger = new Logger(ImageService.name)

	async convertToWebp(inputPath: string, outputPath: string, maxSide: number) {
		try {
			await sharp(inputPath, { animated: true })
				.autoOrient()
				.resize({
					width: maxSide,
					height: maxSide,
					fit: 'inside',
					withoutEnlargement: true
				})
				.webp({ quality: WEBP_QUALITY })
				.toFile(outputPath)
		} catch (err) {
			this.logger.warn(`Unreadable image: ${err}`)
			throw new BadRequestException('Image file cannot be read')
		}
	}
}
