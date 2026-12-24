import * as React from 'react'

export interface IActionEmailProps {
	title: string
	text: string
	action: string
	note: string
	url: string
}

export default function ActionEmail({
	title,
	text,
	action,
	note,
	url
}: IActionEmailProps) {
	return (
		<div>
			<h1>{title}</h1>

			<p>{text}</p>

			<a href={url}>{action}</a>

			<p>{url}</p>

			<p>{note}</p>
		</div>
	)
}
