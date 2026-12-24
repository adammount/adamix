'use client'

import { useTranslations } from 'next-intl'

import { useUserSettings } from '@/entities/user'

import { PageHeading } from '@/shared/ui/page-heading'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

import { AccountPanel } from './account-panel'
import { NotificationsPanel } from './notifications-panel'
import { PlaybackPanel } from './playback-panel'
import { PrivacyPanel } from './privacy-panel'

export function SettingsContent() {
	const t = useTranslations()
	const { settings, update } = useUserSettings()

	return (
		<section className='flex flex-col gap-[20rem] md:gap-[36rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>{t('nav.settings')}</PageHeading>

			{settings ? (
				<div className='grid grid-cols-1 items-start gap-[20rem] md:grid-cols-2'>
					<div className='flex flex-col gap-[20rem]'>
						<AccountPanel />
						<PrivacyPanel
							settings={settings}
							update={update}
						/>
					</div>
					<div className='flex flex-col gap-[20rem]'>
						<NotificationsPanel
							settings={settings}
							update={update}
						/>
						<PlaybackPanel
							settings={settings}
							update={update}
						/>
					</div>
				</div>
			) : (
				<div className='grid grid-cols-1 gap-[20rem] md:grid-cols-2'>
					<SkeletonLoader
						count={4}
						className='h-[280rem] w-full rounded-[24rem] md:h-[340rem] md:rounded-[40rem]'
					/>
				</div>
			)}
		</section>
	)
}
