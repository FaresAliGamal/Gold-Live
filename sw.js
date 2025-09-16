// sw.js

const CACHE_NAME = 'gold-live-cache-v1';
const APP_SHELL_URLS = [
    '/',
    '/index.html',
    '/index.tsx',
    'https://cdn.tailwindcss.com',
    'https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap',
];

// Event: install
// Caches the core application shell files.
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            console.log('Service Worker: Caching App Shell');
            // Using addAll, which is atomic. If one file fails, the whole operation fails.
            return cache.addAll(APP_SHELL_URLS).catch(error => {
                console.error('Failed to cache app shell during install:', error);
            });
        })
    );
});

// Event: activate
// Cleans up old caches that are no longer needed.
self.addEventListener('activate', (event) => {
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) =>
            Promise.all(
                cacheNames.map((cacheName) => {
                    if (!cacheWhitelist.includes(cacheName)) {
                        console.log('Service Worker: Deleting old cache', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            )
        )
    );
    // Force the new service worker to take control immediately.
    return self.clients.claim();
});

// Event: fetch
// Intercepts network requests and serves assets from the cache if available.
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Ignore requests to the CORS proxy to always get fresh data.
    if (url.origin.includes('corsproxy.io')) {
        return;
    }
    
    // Ignore requests that are not GET.
    if (request.method !== 'GET') {
        return;
    }

    // For App Shell assets, use a "stale-while-revalidate" strategy.
    // This serves the cached version immediately for speed, then updates the cache in the background.
    if (APP_SHELL_URLS.some(path => url.pathname === new URL(path, url.origin).pathname || url.href === path)) {
        event.respondWith(
            caches.open(CACHE_NAME).then((cache) => {
                return cache.match(request).then((cachedResponse) => {
                    const fetchPromise = fetch(request).then((networkResponse) => {
                        // Don't cache opaque responses (e.g., from no-cors requests) for the app shell
                         if(networkResponse.type !== 'opaque') {
                            cache.put(request, networkResponse.clone());
                         }
                        return networkResponse;
                    });
                    // Return the cached response if it exists, otherwise wait for the network.
                    return cachedResponse || fetchPromise;
                });
            })
        );
    } 
    // For images, use a "cache-first" strategy.
    // If the image is in the cache, serve it. Otherwise, fetch from the network and cache it for next time.
    else if (request.destination === 'image') {
        event.respondWith(
            caches.open(CACHE_NAME).then((cache) => {
                return cache.match(request).then((response) => {
                    return response || fetch(request).then((networkResponse) => {
                        cache.put(request, networkResponse.clone());
                        return networkResponse;
                    });
                });
            })
        );
    } 
    // For all other requests, just use the network.
    else {
        return;
    }
});

// Event: message
// Handles communication from the main app thread to manage notifications.
self.addEventListener('message', (event) => {
    const { command, data } = event.data;

    if (command === 'SHOW_OR_UPDATE_NOTIFICATION') {
        const { id, name, formattedPrice } = data;
        const notificationTag = `price-tracker-${id}`;
        const title = `${name}`;
        const options = {
            body: `السعر الحالي: ${formattedPrice}`,
            icon: '/icon.png', // You should add an icon to your project root
            tag: notificationTag,
            silent: true, // No sound on update
            requireInteraction: true, // Makes the notification persistent
        };
        event.waitUntil(self.registration.showNotification(title, options));
    } else if (command === 'CLOSE_NOTIFICATION') {
        const { id } = data;
        const notificationTag = `price-tracker-${id}`;
        event.waitUntil(
            self.registration.getNotifications({ tag: notificationTag }).then((notifications) => {
                notifications.forEach((notification) => notification.close());
            })
        );
    }
});