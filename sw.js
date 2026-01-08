const CACHE_NAME = 'polymarket-ai-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/src/styles.css',
    '/src/main.js',
    '/logo.png',
    '/manifest.json'
];

// Install Event: Cache App Shell
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

// Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
});

// Fetch Event: Network First, falling back to Cache
// This strategy is best for content that updates frequently (like chat apps),
// but ensures the app header/shell loads even if offline.
self.addEventListener('fetch', (event) => {
    event.respondWith(
        fetch(event.request)
            .catch(() => {
                return caches.match(event.request);
            })
    );
});
