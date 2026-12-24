import { useTranslations } from 'next-intl'
import { useId } from 'react'

import type { IDashboardChartPoint } from '@/entities/channel'

import { useFormat } from '@/shared/i18n/use-format'

import { getAxisTicks, getLinePath } from './lib/chart-geometry'

const SIZE = { width: 282, height: 131 }

export function AnalyticsChart({ points }: { points: IDashboardChartPoint[] }) {
	const t = useTranslations()
	const format = useFormat()
	const gradientId = useId()

	if (!points.length) return <p className='text-[14rem] text-white-60'>{t('dashboard.noData')}</p>

	const values = points.map(({ views }) => views)
	const peak = Math.max(...values)
	const total = values.reduce((sum, value) => sum + value, 0)
	const ticks = getAxisTicks(peak)
	const axisPoints = [points[0], points[Math.floor(points.length / 2)], points[points.length - 1]]

	return (
		<div
			role='img'
			aria-label={t('dashboard.chartLabel', {
				from: format.shortDate(axisPoints[0].date),
				to: format.shortDate(axisPoints[2].date),
				total,
				peak
			})}
			className='relative h-[249rem] w-full'
		>
			<div className='absolute bottom-[24rem] left-0 top-0 flex flex-col justify-between text-[12rem] leading-[16rem] font-semibold text-white'>
				{ticks.map(tick => (
					<span key={tick}>{format.number(tick)}</span>
				))}
			</div>

			<div className='absolute bottom-[32rem] left-[40rem] right-0 top-[8rem]'>
				<div className='absolute inset-0 flex flex-col justify-between'>
					{ticks.map(tick => (
						<div
							key={tick}
							className='h-[1rem] w-full rounded-full bg-white-15'
						/>
					))}
				</div>
				<svg
					viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
					preserveAspectRatio='none'
					className='absolute inset-0 size-full overflow-visible'
				>
					<defs>
						<linearGradient
							id={gradientId}
							x1='0'
							y1='0'
							x2={SIZE.width}
							y2='0'
							gradientUnits='userSpaceOnUse'
						>
							<stop stopColor='var(--color-secondary)' />
							<stop
								offset='1'
								stopColor='var(--color-accent)'
							/>
						</linearGradient>
					</defs>
					<path
						d={getLinePath(values, ticks[0], SIZE)}
						stroke={`url(#${gradientId})`}
						strokeWidth='3'
						strokeLinecap='round'
						strokeLinejoin='round'
						fill='none'
						vectorEffect='non-scaling-stroke'
					/>
				</svg>
			</div>

			<div className='absolute bottom-0 left-[40rem] right-0 flex justify-between text-[12rem] leading-[16rem] font-semibold text-white'>
				{axisPoints.map(point => (
					<span key={point.date}>{format.shortDate(point.date)}</span>
				))}
			</div>
		</div>
	)
}
