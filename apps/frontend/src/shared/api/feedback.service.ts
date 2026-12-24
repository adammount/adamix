import { instance } from './axios'

class FeedbackService {
	send(text: string) {
		return instance.post('/feedback', { text })
	}
}

export const feedbackService = new FeedbackService()
