import { useTranslations } from 'next-intl'
import { type Control, Controller } from 'react-hook-form'

import { UploadField } from '@/features/upload-file'

import type { ChannelFormData } from './use-settings'

interface Props {
	control: Control<ChannelFormData>
}

export function SettingsMediaFields({ control }: Props) {
	const t = useTranslations()
	return (
		<div className='flex flex-col gap-[20rem]'>
			<Controller
				control={control}
				name='channel.avatarUrl'
				render={({ field: { onChange, value }, fieldState: { error } }) => (
					<UploadField
						label={t('studio.avatar')}
						onChange={onChange}
						value={value}
						error={error?.message}
						folder='avatars'
						sizePreview={[120, 120]}
					/>
				)}
			/>

			<Controller
				control={control}
				name='channel.bannerUrl'
				render={({ field: { onChange, value }, fieldState: { error } }) => (
					<UploadField
						label={t('studio.banner')}
						onChange={onChange}
						value={value}
						error={error?.message}
						folder='banners'
						sizePreview={[446, 250]}
						overlay='/images/overlay.png'
					/>
				)}
			/>
		</div>
	)
}
