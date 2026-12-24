import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

export function VideoRowSkeleton({ count }: { count: number }) {
	return (
		<SkeletonLoader
			count={count}
			className='aspect-[278/174] w-full rounded-[20rem] md:aspect-auto md:h-[174rem] md:w-[278rem] md:rounded-[28rem]'
		/>
	)
}
