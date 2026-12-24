import type { RefObject } from 'react'
import ReCAPTCHA from 'react-google-recaptcha'

import styles from './captcha.module.scss'

export function Recaptcha({ recaptchaRef }: { recaptchaRef: RefObject<ReCAPTCHA | null> }) {
	return (
		<ReCAPTCHA
			ref={recaptchaRef}
			size='normal'
			sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || ''}
			theme='light'
			className={styles.recaptcha}
		/>
	)
}
