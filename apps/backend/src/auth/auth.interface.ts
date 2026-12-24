export interface IAuthTokens {
	accessToken: string
	refreshToken: string
}

export interface ITokenPayload {
	id: string
	sid: string
	type: 'access' | 'refresh'
}
