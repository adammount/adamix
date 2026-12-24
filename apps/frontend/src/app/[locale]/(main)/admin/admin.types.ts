import type { ReportReason } from '@/features/report'

import type { IVideosPagination } from '@/entities/video'

import type { IPagination } from '@/shared/types/pagination.types'

export interface IAdminOverview {
	users: number
	videos: number
	comments: number
	reports: number
	feedback: number
}

export interface IAdminUser {
	id: string
	name: string | null
	email: string
	role: 'USER' | 'ADMIN'
	isBlocked: boolean
	createdAt: string
	channel: {
		slug: string
		avatarUrl: string | null
		isVerified: boolean
		_count: { videos: number; subscribers: number }
	} | null
}

export interface IAdminUserUpdate {
	isBlocked?: boolean
	isVerified?: boolean
	role?: IAdminUser['role']
}

interface IAuthor {
	id: string
	name: string | null
}

export interface IReport {
	id: string
	reason: ReportReason
	text: string | null
	createdAt: string
	user: IAuthor
	video: { id: string; publicId: string; title: string } | null
	comment: {
		id: string
		text: string
		user: IAuthor
		video: { publicId: string; title: string }
	} | null
}

export interface IFeedback {
	id: string
	text: string
	createdAt: string
	user: (IAuthor & { email: string }) | null
}

export interface IAdminUsersPage extends IPagination {
	users: IAdminUser[]
}

export type IAdminVideosPage = IVideosPagination

export interface IReportsPage extends IPagination {
	reports: IReport[]
}

export interface IFeedbackPage extends IPagination {
	feedback: IFeedback[]
}
