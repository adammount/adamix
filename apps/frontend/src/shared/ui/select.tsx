import { ChevronDown } from 'lucide-react'

interface Option {
	label: string
	value: string
}

interface Props {
	label: string
	value: string
	onChange: (value: string) => void
	options: Option[]
}

export function Select({ label, value, onChange, options }: Props) {
	return (
		<div className='relative w-[176rem] md:w-[256rem]'>
			<select
				aria-label={label}
				value={value}
				onChange={e => onChange(e.target.value)}
				className='field-surface h-[36rem] w-full cursor-pointer appearance-none px-[16rem] pr-[36rem] text-[12rem] text-white md:h-[44rem] md:text-[14rem]'
			>
				{options.map(option => (
					<option
						key={option.value}
						value={option.value}
						className='bg-bg text-white'
					>
						{option.label}
					</option>
				))}
			</select>
			<ChevronDown
				aria-hidden='true'
				className='pointer-events-none absolute right-[17rem] top-1/2 size-[11rem] -translate-y-1/2 text-white'
			/>
		</div>
	)
}
