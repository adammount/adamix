import { useTranslations } from 'next-intl'
import { type KeyboardEvent, useId, useState } from 'react'

import { FieldError } from './field-error'

interface Props {
	label: string
	placeholder?: string
	error?: string
	tags: string[]
	onTagsChange: (tags: string[]) => void
}

export function TagsField({ label, placeholder, error, tags, onTagsChange }: Props) {
	const t = useTranslations()
	const [inputValue, setInputValue] = useState('')
	const inputId = useId()
	const errorId = useId()

	const addTag = () => {
		const tag = inputValue.trim()
		if (!tag || tags.includes(tag)) return

		setInputValue('')
		onTagsChange([...tags, tag])
	}

	const removeTag = (removedTag: string) => {
		onTagsChange(tags.filter(tag => tag !== removedTag))
	}

	const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		if (event.key === ',' || event.key === 'Enter') {
			event.preventDefault()
			addTag()
		} else if (event.key === 'Backspace' && !inputValue && tags.length) {
			event.preventDefault()
			removeTag(tags[tags.length - 1])
		}
	}

	return (
		<div className='flex flex-col gap-[8rem]'>
			<label
				htmlFor={inputId}
				className='field-label'
			>
				{label}
			</label>
			<div className='field-surface flex w-full flex-wrap gap-[8rem] px-[16rem] py-[10rem]'>
				{tags.map(tag => (
					<span
						key={tag}
						className='flex items-center gap-[6rem] rounded-[16rem] bg-surface-hover px-[12rem] py-[4rem] text-[12rem] text-white'
					>
						{tag}
						<button
							type='button'
							onClick={() => removeTag(tag)}
							aria-label={t('common.removeTag', { tag })}
							className='px-[4rem] text-white-60 transition-fast hover-desktop:text-white'
						>
							&times;
						</button>
					</span>
				))}
				<input
					id={inputId}
					type='text'
					value={inputValue}
					onChange={event => setInputValue(event.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={placeholder ?? t('common.enterTags')}
					aria-invalid={!!error}
					aria-describedby={error ? errorId : undefined}
					className='flex-grow bg-transparent text-[14rem] text-white outline-none placeholder:text-white-60'
				/>
			</div>
			<FieldError
				id={errorId}
				message={error}
			/>
		</div>
	)
}
