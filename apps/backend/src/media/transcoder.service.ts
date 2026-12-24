import { Injectable } from '@nestjs/common'
import ffmpeg from 'fluent-ffmpeg'
import type { IVideoMetadata } from './media.interface'

interface IConvertParams {
	inputPath: string
	outputPath: string
	height: number
	onProgress: (percent: number) => void
}

@Injectable()
export class TranscoderService {
	getMetadata(filePath: string): Promise<IVideoMetadata> {
		return new Promise((resolve, reject) => {
			ffmpeg.ffprobe(filePath, (err, { streams, format } = {} as never) => {
				if (err) {
					reject(err)
					return
				}

				const video = streams.find(stream => stream.codec_type === 'video')
				if (!video?.width || !video.height) {
					reject(new Error('Video stream not found'))
					return
				}

				resolve({
					width: video.width,
					height: video.height,
					duration: Math.round(Number(format.duration) || 0)
				})
			})
		})
	}

	async convert({ inputPath, outputPath, height, onProgress }: IConvertParams) {
		await new Promise<void>((resolve, reject) => {
			ffmpeg(inputPath)
				.videoCodec('libx264')
				.audioCodec('aac')
				.outputOptions([
					'-vf',
					`scale=-2:${height}`,
					'-preset',
					'veryfast',
					'-crf',
					'23',
					'-movflags',
					'+faststart',
					'-f',
					'mp4'
				])
				.output(outputPath)
				.on('progress', ({ percent }) => onProgress(percent ?? 0))
				.on('end', () => resolve())
				.on('error', reject)
				.run()
		})
	}
}
