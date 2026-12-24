import { useEffect } from 'react'
import { type SubmitHandler, useForm } from 'react-hook-form'

import { type IProfileUpdate, useProfile, useUpdateProfile } from '@/entities/user'

export type ChannelFormData = Required<Pick<IProfileUpdate, 'channel'>>

export function useSettings() {
	const form = useForm<ChannelFormData>({ mode: 'onChange' })

	const { profile } = useProfile()
	const { mutate, isPending } = useUpdateProfile()

	useEffect(() => {
		if (!profile) return

		const { channel } = profile

		form.reset({
			channel: {
				slug: channel?.slug ?? '',
				description: channel?.description ?? '',
				avatarUrl: channel?.avatarUrl ?? '',
				bannerUrl: channel?.bannerUrl ?? ''
			}
		})
	}, [form, profile])

	const onSubmit: SubmitHandler<ChannelFormData> = data => mutate(data)

	return { form, onSubmit, isPending, isProfileLoading: !profile }
}
