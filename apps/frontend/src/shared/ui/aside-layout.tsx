import type { ReactNode } from 'react'

import { PageHeading } from './page-heading'

interface Props {
	title: string
	aside?: ReactNode
	children: ReactNode
}

export function AsideLayout({ title, aside, children }: Props) {
	return (
		<section className='grid grid-cols-1 items-start gap-[20rem] md:grid-cols-[minmax(0,1fr)_auto] md:grid-rows-[auto_1fr] md:gap-x-[24rem] md:gap-y-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>{title}</PageHeading>
			{aside && (
				<div className='md:sticky md:top-[16rem] md:col-start-2 md:row-span-2 md:row-start-1'>
					{aside}
				</div>
			)}
			<div className='min-w-0 md:col-start-1 md:row-start-2'>{children}</div>
		</section>
	)
}
