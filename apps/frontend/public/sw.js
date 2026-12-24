const VERSION = 'v3'
const PRECACHE = `adamix-precache-${VERSION}`
const STATIC_CACHE = `adamix-static-${VERSION}`
const IMAGE_CACHE = `adamix-images-${VERSION}`
const ACTIVE_CACHES = [PRECACHE, STATIC_CACHE, IMAGE_CACHE]

const MAX_CACHE_ENTRIES = 100
const OFFLINE_URL = '/offline'

const PRECACHE_URLS = [
	OFFLINE_URL,
	'/manifest.json',
	'/images/icon-192.png',
	'/images/icon-512.png',
	'/images/icon-maskable.png'
]

self.addEventListener('install', event => {
	event.waitUntil(
		caches
			.open(PRECACHE)
			.then(cache => cache.addAll(PRECACHE_URLS))
			.then(() => self.skipWaiting())
	)
})

self.addEventListener('activate', event => {
	event.waitUntil(
		caches
			.keys()
			.then(keys =>
				Promise.all(keys.filter(key => !ACTIVE_CACHES.includes(key)).map(key => caches.delete(key)))
			)
			.then(() => self.clients.claim())
	)
})

self.addEventListener('fetch', event => {
	const { request } = event
	const url = new URL(request.url)

	if (request.method !== 'GET' || url.origin !== self.location.origin) return

	if (request.mode === 'navigate') {
		event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)))
	} else if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/fonts/')) {
		event.respondWith(cacheFirst(event, STATIC_CACHE))
	} else if (url.pathname.startsWith('/images/')) {
		event.respondWith(staleWhileRevalidate(event, IMAGE_CACHE))
	}
})

self.addEventListener('push', event => {
	if (!event.data) return

	const { title, body, url } = event.data.json()

	event.waitUntil(
		self.registration.showNotification(title, {
			body,
			icon: '/images/icon-192.png',
			badge: '/images/badge-72.png',
			tag: url,
			data: { url }
		})
	)
})

self.addEventListener('notificationclick', event => {
	event.notification.close()
	event.waitUntil(openPage(event.notification.data.url))
})

async function openPage(url) {
	const windows = await self.clients.matchAll({ type: 'window' })
	const opened = windows.find(client => client.url === url)

	return opened ? opened.focus() : self.clients.openWindow(url)
}

async function cacheFirst(event, cacheName) {
	const cached = await caches.match(event.request)
	return cached || fetchAndCache(event, cacheName)
}

async function staleWhileRevalidate(event, cacheName) {
	const cached = await caches.match(event.request)
	const network = fetchAndCache(event, cacheName)

	if (!cached) return network

	event.waitUntil(network.catch(() => {}))
	return cached
}

async function fetchAndCache(event, cacheName) {
	const response = await fetch(event.request)

	if (response.status === 200)
		event.waitUntil(saveToCache(event.request, response.clone(), cacheName))

	return response
}

async function saveToCache(request, response, cacheName) {
	const cache = await caches.open(cacheName)
	await cache.put(request, response)

	const keys = await cache.keys()
	await Promise.all(
		keys.slice(0, Math.max(0, keys.length - MAX_CACHE_ENTRIES)).map(key => cache.delete(key))
	)
}
