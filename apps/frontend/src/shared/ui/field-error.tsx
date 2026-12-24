import { CircleAlert } from 'lucide-react'

interface Props {
	id: string
	message?: string
}

export function FieldError({ id, message }: Props) {
	if (!message) return null

	return (
		<p
			id={id}
			role='alert'
			className='animate-fade-in flex items-start gap-[6rem] text-[12rem] leading-[16rem] text-danger'
		>
			<CircleAlert
				className='mt-[1rem] size-[14rem] shrink-0'
				aria-hidden='true'
			/>
			{message}
		</p>
	)
}
