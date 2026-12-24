import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { type ISingleVideo, getVideoUrl } from '@/entities/video'

export function DownloadButton({ video }: { video: ISingleVideo }) {
	const t = useTranslations()
	const fileName = `${video.title}.mp4`
	const url = getVideoUrl(video.maxResolution, video.videoFileName)

	return (
		<a
			href={`${url}?download=${encodeURIComponent(fileName)}`}
			download={fileName}
			className='glass-pill h-[36rem] gap-[8rem] px-[17rem] text-[12rem] md:h-[44rem] md:px-[21rem] md:text-[14rem]'
		>
			<Download
				className='size-[14rem] md:size-[16rem]'
				aria-hidden='true'
			/>
			{t('video.download')}
		</a>
	)
}
