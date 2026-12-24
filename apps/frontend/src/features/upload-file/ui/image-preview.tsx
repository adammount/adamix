import { useTranslations } from 'next-intl'
import Image from 'next/image'

import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

interface Props {
	isLoading: boolean
	value?: string
	overlay?: string
	sizePreview?: [number, number]
}

export function ImagePreview({ isLoading, overlay, value, sizePreview = [100, 100] }: Props) {
	const t = useTranslations()
	const [width, height] = sizePreview
	const size = {
		width: `${width}rem`,
		maxWidth: '100%',
		aspectRatio: `${width} / ${height}`
	}

	return (
		<div>
			{isLoading ? (
				<SkeletonLoader
					className='rounded-[20rem]'
					style={size}
				/>
			) : (
				!!value && (
					<div
						className='relative overflow-hidden rounded-[20rem]'
						style={size}
					>
						<Image
							alt={t('upload.uploadedFile')}
							className='object-cover'
							src={value}
							fill
						/>
						{!!overlay && (
							<Image
								alt=''
								className='z-[1] object-cover'
								src={overlay}
								fill
							/>
						)}
					</div>
				)
			)}
		</div>
	)
}
