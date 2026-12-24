import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { type Control, useWatch } from 'react-hook-form'

import type { IVideoFormData } from '@/entities/video'

interface Props {
	control: Control<IVideoFormData>
}

export function VideoFormRightSide({ control }: Props) {
	const t = useTranslations()
	const [thumbnail, fileName] = useWatch({ control, name: ['thumbnailUrl', 'videoFileName'] })

	return (
		<div className='overflow-hidden rounded-[24rem] glass'>
			<div className='relative aspect-video w-full overflow-hidden'>
				{thumbnail ? (
					<Image
						alt={t('upload.thumbnailAlt')}
						src={thumbnail}
						fill
						sizes='249px'
						className='object-cover'
					/>
				) : (
					<div className='flex size-full items-center justify-center bg-black-60 text-[12rem] text-white-60'>
						{t('upload.waitThumbnail')}
					</div>
				)}
			</div>
			<div className='flex flex-col gap-[2rem] p-[12rem]'>
				<span className='text-[12rem] text-white-60'>{t('upload.fileName')}</span>
				<span className='line-clamp-1 text-[12rem] text-white'>{fileName}</span>
			</div>
		</div>
	)
}
