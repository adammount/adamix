import type { IChannel } from '@/entities/channel'

type ChannelUpdate = Pick<IChannel, 'slug'> &
	Partial<Pick<IChannel, 'avatarUrl' | 'bannerUrl' | 'description'>>

export interface IProfileUpdate {
	name?: string
	email?: string
	password?: string
	currentPassword?: string
	channel?: ChannelUpdate
}
