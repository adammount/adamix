'use client'

import { useQuery } from '@tanstack/react-query'
import { useParams } from 'next/navigation'

import NotFoundPage from '@/app/[locale]/not-found'

import { useAuth } from '@/entities/session'
import { videoService } from '@/entities/video'

import { QUERY_KEYS } from '@/shared/config/query-keys'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { SingleVideo } from './single-video'

export default function HiddenVideoPage() {
	const { publicId } = useParams<{ publicId: string }>()
	const { isLoggedIn } = useAuth()

	const { data: video, isLoading } = useQuery({
		queryKey: QUERY_KEYS.OWN_VIDEO(publicId),
		queryFn: () => videoService.byPublicIdForViewer(publicId),
		enabled: isLoggedIn,
		retry: false
	})

	if (isLoading) return <SkeletonLoader className='aspect-video h-auto w-full rounded-[24rem]' />

	return video ? <SingleVideo video={video} /> : <NotFoundPage />
}
