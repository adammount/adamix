import type { Metadata, Viewport } from 'next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import type { PropsWithChildren } from 'react'

import { SITE_NAME, SITE_URL, THEME_COLOR } from '@/shared/config/site'
import { getPageTranslations } from '@/shared/i18n/page-metadata'
import { routing } from '@/shared/i18n/routing'

import { playfairDisplay, plusJakartaSans } from '../fonts'
import '../globals.css'

import { Providers } from './_providers/providers'

interface LocaleProps {
	params: Promise<{ locale: string }>
}

export const fetchCache = 'default-cache'

export function generateStaticParams() {
	return routing.locales.map(locale => ({ locale }))
}

const METADATA: Metadata = {
	icons: {
		icon: [
			{ url: '/images/favicon.ico', sizes: 'any' },
			{ url: '/images/icon-192.png', sizes: '192x192', type: 'image/png' },
			{ url: '/images/icon-512.png', sizes: '512x512', type: 'image/png' }
		],
		shortcut: '/images/favicon.ico',
		apple: [{ url: '/images/icon-192.png', sizes: '192x192', type: 'image/png' }]
	},
	appleWebApp: {
		capable: true,
		statusBarStyle: 'black-translucent',
		title: SITE_NAME
	},
	title: {
		absolute: SITE_NAME,
		template: `%s | ${SITE_NAME}`
	},
	openGraph: {
		type: 'website',
		siteName: SITE_NAME,
		images: [
			{
				url: '/images/share.jpg',
				width: 1200,
				height: 630,
				alt: SITE_NAME
			}
		]
	},
	metadataBase: new URL(SITE_URL),
	applicationName: SITE_NAME,
	authors: {
		name: 'Max Shushval [RED Group]',
		url: 'https://htmllessons.io'
	},
	manifest: '/manifest.json',
	publisher: 'Max Shushval [RED Group]',
	formatDetection: {
		telephone: false
	}
}

export async function generateMetadata(props: LocaleProps): Promise<Metadata> {
	const t = await getPageTranslations(props)

	return { ...METADATA, description: t('siteDescription') }
}

export const viewport: Viewport = {
	themeColor: THEME_COLOR,
	width: 'device-width',
	initialScale: 1,
	viewportFit: 'cover'
}

export default async function RootLayout({ children, params }: PropsWithChildren<LocaleProps>) {
	const { locale } = await params
	if (!hasLocale(routing.locales, locale)) notFound()

	setRequestLocale(locale)

	return (
		<html
			lang={locale}
			className={`${plusJakartaSans.variable} ${playfairDisplay.variable}`}
		>
			<body>
				<NextIntlClientProvider>
					<Providers>{children}</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	)
}
