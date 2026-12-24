export interface IEmailMessage {
	to: string
	subject: string
	html: string
}

export interface EmailProvider {
	send(message: IEmailMessage): Promise<void>
}

export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER')
