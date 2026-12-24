interface Props {
	title: string
	value: string
}

export function StatCard({ title, value }: Props) {
	return (
		<div className='flex flex-col justify-center gap-[4rem] rounded-[20rem] border border-accent bg-surface px-[13rem] py-[17rem] backdrop-blur-[8rem] md:rounded-[28rem] md:p-[21rem]'>
			<h2 className='font-heading text-[18rem] font-bold text-white'>{title}</h2>
			<span className='font-heading text-[36rem] font-bold leading-[40rem] text-white md:font-medium'>
				{value}
			</span>
		</div>
	)
}
