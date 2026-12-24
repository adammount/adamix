'use client'

import cn from 'clsx'
import { useTranslations } from 'next-intl'
import Link from 'next/link'
import type { PropsWithChildren } from 'react'

import { useProfile } from '@/entities/user'

import { PAGE } from '@/shared/config/public-page'
import { usePathname } from '@/shared/i18n/navigation'
import { EmptyState } from '@/shared/ui/empty-state'
import { PageHeading } from '@/shared/ui/page-heading'
import { SkeletonLoader } from '@/shared/ui/skeleton-loader'

const SECTIONS = [
	{ href: PAGE.ADMIN, label: 'admin.overview' },
	{ href: PAGE.ADMIN_USERS, label: 'admin.users' },
	{ href: PAGE.ADMIN_VIDEOS, label: 'admin.videos' },
	{ href: PAGE.ADMIN_CATEGORIES, label: 'admin.categories' },
	{ href: PAGE.ADMIN_FEEDBACK, label: 'admin.feedback' }
] as const

export function AdminLayout({ children }: PropsWithChildren) {
	const t = useTranslations()
	const pathname = usePathname()
	const { profile } = useProfile()

	if (!profile) return <SkeletonLoader className='h-[240rem] rounded-[28rem]' />
	if (profile.role !== 'ADMIN') return <EmptyState title={t('admin.denied')} />

	return (
		<section className='flex flex-col gap-[16rem] md:gap-[24rem]'>
			<PageHeading className='text-[30rem] md:text-[36rem]'>{t('nav.admin')}</PageHeading>
			<nav
				aria-label={t('admin.sections')}
				className='flex gap-[8rem] overflow-x-auto [scrollbar-width:none]'
			>
				{SECTIONS.map(({ href, label }) => (
					<Link
						key={href}
						href={href}
						aria-current={pathname === href ? 'page' : undefined}
						className={cn(
							'transition-base flex h-[36rem] shrink-0 items-center rounded-[24rem] border border-white-15 px-[17rem] text-[12rem] font-semibold md:text-[14rem]',
							pathname === href
								? 'border-accent/60 bg-accent/15 text-white'
								: 'text-white-60 hover-desktop:bg-surface hover-desktop:text-white'
						)}
					>
						{t(label)}
					</Link>
				))}
			</nav>
			{children}
		</section>
	)
}
