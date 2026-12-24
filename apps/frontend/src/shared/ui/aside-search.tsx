import { Search } from 'lucide-react'

interface Props {
	label: string
	placeholder: string
	value: string
	onChange: (value: string) => void
}

export function AsideSearch({ label, placeholder, value, onChange }: Props) {
	return (
		<div className='field-surface flex h-[36rem] w-full items-center justify-between gap-[8rem] px-[16rem] md:h-[44rem]'>
			<input
				type='search'
				aria-label={label}
				placeholder={placeholder}
				value={value}
				onChange={event => onChange(event.target.value)}
				className='h-full w-full bg-transparent text-[12rem] leading-none text-white outline-none placeholder:text-white-60 md:text-[14rem]'
			/>
			<Search
				className='size-[12rem] shrink-0 text-white-60'
				aria-hidden='true'
			/>
		</div>
	)
}
