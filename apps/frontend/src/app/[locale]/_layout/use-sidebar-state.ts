import { useSyncExternalStore } from 'react'

const STORAGE_KEY = 'sidebar-showed'

let listeners: (() => void)[] = []

function subscribe(listener: () => void) {
	listeners = [...listeners, listener]
	return () => {
		listeners = listeners.filter(item => item !== listener)
	}
}

function getSnapshot() {
	return localStorage.getItem(STORAGE_KEY) !== 'false'
}

function getServerSnapshot() {
	return true
}

function toggleSidebar() {
	localStorage.setItem(STORAGE_KEY, String(!getSnapshot()))
	listeners.forEach(listener => listener())
}

export function useSidebarState() {
	const isSidebarExpanded = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

	return { isSidebarExpanded, toggleSidebar }
}
