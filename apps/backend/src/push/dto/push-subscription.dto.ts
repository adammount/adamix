import { IsNotEmpty, IsString, MaxLength, ValidateBy } from 'class-validator'
import { isPushEndpoint } from '../push-endpoint.util'

export class PushEndpointDto {
	@ValidateBy({
		name: 'isPushEndpoint',
		validator: {
			validate: isPushEndpoint,
			defaultMessage: () => 'Unknown push service'
		}
	})
	@MaxLength(1000)
	endpoint: string
}

export class PushSubscriptionDto extends PushEndpointDto {
	@IsString()
	@IsNotEmpty()
	@MaxLength(200)
	p256dh: string

	@IsString()
	@IsNotEmpty()
	@MaxLength(100)
	auth: string
}
