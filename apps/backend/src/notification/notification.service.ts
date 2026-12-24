import { EmailService } from '@/email/email.service'
import type { Prisma } from '@/generated/prisma'
import { type Locale, toLocale } from '@/i18n/locale'
import { PrismaService } from '@/prisma/prisma.service'
import { PushService } from '@/push/push.service'
import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NEW_VIDEO_TITLES, REPLY_TITLES } from './notification.texts'

type NotificationKind = 'newVideoAlerts' | 'commentMentions'

const RECIPIENT_SELECT = {
	email: true,
	verificationToken: true,
	settings: { select: { emailNotifications: true, language: true } },
	pushSubscriptions: { select: { endpoint: true, p256dh: true, auth: true } }
} satisfies Prisma.UserSelect

type Recipient = Prisma.UserGetPayload<{ select: typeof RECIPIENT_SELECT }>

interface INotification {
	getTitle: (locale: Locale) => string
	text: string
	publicId: string
}

export function getRecipientWhere(
	kind: NotificationKind
): Prisma.UserWhereInput {
	return {
		isBlocked: false,
		NOT: { settings: { is: { [kind]: false } } }
	}
}

@Injectable()
export class NotificationService {
	private readonly logger = new Logger(NotificationService.name)

	constructor(
		private readonly prisma: PrismaService,
		private readonly emailService: EmailService,
		private readonly pushService: PushService,
		private readonly configService: ConfigService
	) {}

	notifyAboutVideo(videoId: string) {
		this.sendVideoAlerts(videoId).catch(err =>
			this.logger.error('New video alerts failed', err)
		)
	}

	notifyAboutReply(replyId: string, recipientId: string) {
		this.sendReplyAlert(replyId, recipientId).catch(err =>
			this.logger.error('Reply alert failed', err)
		)
	}

	private async sendVideoAlerts(videoId: string) {
		const { count } = await this.prisma.video.updateMany({
			where: {
				id: videoId,
				isPublic: true,
				isBlocked: false,
				announcedAt: null
			},
			data: { announcedAt: new Date() }
		})
		if (!count) return

		const { title, publicId, channel } =
			await this.prisma.video.findUniqueOrThrow({
				where: { id: videoId },
				select: {
					title: true,
					publicId: true,
					channel: {
						select: { id: true, userId: true, user: { select: { name: true } } }
					}
				}
			})
		const recipients = await this.prisma.user.findMany({
			where: {
				...getRecipientWhere('newVideoAlerts'),
				id: { not: channel.userId },
				subscriptions: { some: { id: channel.id } }
			},
			select: RECIPIENT_SELECT
		})

		for (const recipient of recipients) {
			await this.send(recipient, {
				getTitle: locale => NEW_VIDEO_TITLES[locale](channel.user.name),
				text: title,
				publicId
			})
		}
	}

	private async sendReplyAlert(replyId: string, recipientId: string) {
		const recipient = await this.prisma.user.findFirst({
			where: { ...getRecipientWhere('commentMentions'), id: recipientId },
			select: RECIPIENT_SELECT
		})
		if (!recipient) return

		const { text, user, video } =
			await this.prisma.videoComment.findUniqueOrThrow({
				where: { id: replyId },
				select: {
					text: true,
					user: { select: { name: true } },
					video: { select: { publicId: true } }
				}
			})

		await this.send(recipient, {
			getTitle: locale => REPLY_TITLES[locale](user.name),
			text,
			publicId: video.publicId
		})
	}

	private async send(
		{ email, verificationToken, settings, pushSubscriptions }: Recipient,
		{ getTitle, text, publicId }: INotification
	) {
		const clientUrl =
			this.configService.get('CLIENT_URL') || 'http://localhost:3000'
		const locale = toLocale(settings?.language)
		const title = getTitle(locale)
		const url = `${clientUrl}/v/${publicId}`
		const canEmail =
			!verificationToken && settings?.emailNotifications !== false

		await Promise.all([
			this.pushService.send(pushSubscriptions, {
				title,
				body: text.slice(0, 200),
				url
			}),
			canEmail &&
				this.emailService
					.sendNotification(email, { title, text, url }, locale)
					.catch(err => this.logger.warn(`Notification was not sent: ${err}`))
		])
	}
}
