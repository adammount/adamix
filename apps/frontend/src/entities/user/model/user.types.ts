import type { IChannel } from '@/entities/channel'

export interface IUser {
	id: string
	name?: string | null
}

export interface IProfile extends IUser {
	email: string
	isEmailVerified: boolean
	role: 'USER' | 'ADMIN'
	channel?: IChannel | null
	subscriptions: IChannel[]
}
