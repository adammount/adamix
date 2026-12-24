import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { useState } from 'react'

import type { IComment } from '@/entities/comment'

import { PAGE } from '@/shared/config/public-page'
import { useFormat } from '@/shared/i18n/use-format'
import { Avatar } from '@/shared/ui/avatar'
import { VerifiedIcon } from '@/shared/ui/verified-icon'

import { CommentActions } from './comment-actions'
import { CommentEditor } from './comment-editor'
import { CommentForm } from './comment-form'
import { CommentReactions } from './comment-reactions'

interface Props {
	comment: IComment
	videoOwnerId?: string
}

export function CommentItem({ comment, videoOwnerId }: Props) {
	const t = useTranslations()
	const format = useFormat()
	const [isEditing, setIsEditing] = useState(false)
	const [isReplying, setIsReplying] = useState(false)

	const { channel, name } = comment.user
	const authorName = name?.trim() || t('common.anonymous')

	return (
		<li className='animate-fade-in flex items-start gap-[12rem]'>
			{channel ? (
				<Link
					href={PAGE.CHANNEL(channel.slug)}
					className='shrink-0'
				>
					<Avatar
						src={channel.avatarUrl}
						name={authorName}
						size={36}
					/>
				</Link>
			) : (
				<Avatar
					name={authorName}
					size={36}
				/>
			)}

			<div className='flex min-w-0 flex-1 flex-col gap-[6rem]'>
				<div className='flex items-start justify-between gap-[8rem]'>
					<div className='flex min-w-0 flex-wrap items-center gap-x-[8rem]'>
						<span className='flex items-center gap-[4rem] text-[12rem] font-semibold text-white'>
							{authorName}
							{channel?.isVerified && <VerifiedIcon className='size-[10rem]' />}
						</span>
						<span className='text-[12rem] leading-[16rem] text-white-60'>
							{format.relativeDate(comment.createdAt)}
						</span>
					</div>
					{!isEditing && (
						<CommentActions
							comment={comment}
							videoOwnerId={videoOwnerId}
							onEdit={() => setIsEditing(true)}
						/>
					)}
				</div>

				{isEditing ? (
					<CommentEditor
						comment={comment}
						onClose={() => setIsEditing(false)}
					/>
				) : (
					<p className='whitespace-pre-wrap break-words text-[12rem] leading-[18rem] text-white-60'>
						{comment.text}
					</p>
				)}

				<CommentReactions
					comment={comment}
					isReplying={isReplying}
					onReply={() => setIsReplying(!isReplying)}
				/>

				{isReplying && (
					<CommentForm
						videoId={comment.videoId}
						parentId={comment.id}
						onDone={() => setIsReplying(false)}
					/>
				)}

				{!!comment.replies?.length && (
					<ul
						aria-label={t('comments.repliesTo', { name: authorName })}
						className='mt-[8rem] flex flex-col gap-[16rem]'
					>
						{comment.replies.map(reply => (
							<CommentItem
								key={reply.id}
								comment={reply}
								videoOwnerId={videoOwnerId}
							/>
						))}
					</ul>
				)}
			</div>
		</li>
	)
}
