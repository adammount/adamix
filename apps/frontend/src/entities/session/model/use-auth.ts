import { useSessionStore } from './store'

export function useAuth() {
	return useSessionStore()
}
