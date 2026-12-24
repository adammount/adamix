import { useTranslations } from 'next-intl'

export function ProcessingProgress({ progress }: { progress: number }) {
	const t = useTranslations()
	const percent = Math.round(progress)

	return (
		<div
			role='progressbar'
			aria-label={t('upload.processing')}
			aria-valuenow={percent}
			aria-valuemin={0}
			aria-valuemax={100}
			className='relative flex h-[36rem] w-full items-center justify-center overflow-hidden rounded-[24rem] border border-white-15 bg-white-15'
		>
			<div
				className='absolute inset-y-0 left-0 animate-pulse bg-gradient-to-r from-white-15 to-accent/50 transition-all'
				style={{ width: `${percent}%` }}
			/>
			<span className='relative text-[14rem] font-medium text-white'>
				{t('upload.progress', { percent })}
			</span>
		</div>
	)
}
