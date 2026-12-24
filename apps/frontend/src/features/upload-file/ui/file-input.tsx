import type { ChangeEvent, InputHTMLAttributes } from 'react'

interface Props extends Omit<
	InputHTMLAttributes<HTMLInputElement>,
	'type' | 'onChange' | 'onSelect'
> {
	onSelect: (file: File) => void
}

export function FileInput({ onSelect, ...props }: Props) {
	const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		event.target.value = ''
		if (file) onSelect(file)
	}

	return (
		<input
			type='file'
			className='sr-only'
			onChange={handleChange}
			{...props}
		/>
	)
}
