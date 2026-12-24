import type { Locale } from '@/i18n/locale'

export const NEW_VIDEO_TITLES: Record<
	Locale,
	(channel: string | null) => string
> = {
	en: channel => (channel ? `${channel}: new video` : 'New video'),
	ru: channel => (channel ? `${channel}: новое видео` : 'Новое видео')
}

export const REPLY_TITLES: Record<Locale, (author: string | null) => string> = {
	en: author => `${author ?? 'Someone'} replied to your comment`,
	ru: author => `${author ?? 'Кто-то'} отвечает на ваш комментарий`
}
