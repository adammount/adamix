import type { Locale } from '@/i18n/locale'
import type { IActionEmailProps } from '@email/action.email'

type EmailTexts = Omit<IActionEmailProps, 'url'>

export const VERIFICATION_TEXTS: Record<Locale, EmailTexts> = {
	en: {
		title: 'Confirm your email',
		text: 'One step left: confirm your email address.',
		action: 'Confirm email',
		note: 'If you did not sign up for Adamix, just delete this message.'
	},
	ru: {
		title: 'Подтверждение почты',
		text: 'Остался один шаг: подтвердите свою почту.',
		action: 'Подтвердить почту',
		note: 'Если вы не регистрировались на Adamix, просто удалите это письмо.'
	}
}

export const PASSWORD_RESET_TEXTS: Record<Locale, EmailTexts> = {
	en: {
		title: 'Password recovery',
		text: 'Follow the link to set a new password. It works for one hour.',
		action: 'Set a new password',
		note: 'If you did not ask for this, just delete this message.'
	},
	ru: {
		title: 'Восстановление пароля',
		text: 'Чтобы задать новый пароль, перейдите по ссылке. Она действует час.',
		action: 'Задать новый пароль',
		note: 'Если вы не запрашивали восстановление, просто удалите это письмо.'
	}
}

export const NOTIFICATION_TEXTS: Record<
	Locale,
	Pick<EmailTexts, 'action' | 'note'>
> = {
	en: {
		action: 'Open on Adamix',
		note: 'You can turn notifications off in the settings.'
	},
	ru: {
		action: 'Открыть на Adamix',
		note: 'Уведомления можно отключить в настройках.'
	}
}
