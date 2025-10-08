/**
 * Service Worker for LCM Master Pro
 * Provides offline functionality and caching
 */

const CACHE_NAME = 'lcm-master-pro-v1.0.0';
const URLS_TO_CACHE = [
    './',
    './index.html',
    './assets/css/style.css',
    './assets/js/script.js',
    './assets/js/sound-effects.js',
    './assets/js/ai-assistant-client.js',
    './manifest.json',
    // Add any other assets you want cached
];

// Install event
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(URLS_TO_CACHE);
            })
            .catch((error) => {
                console.error('Service Worker install failed:', error);
            })
    );
    
    // Activate immediately
    self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    
    // Take control immediately
    self.clients.claim();
});

// Fetch event - Network first, cache fallback
self.addEventListener('fetch', (event) => {
    // Skip non-GET requests
    if (event.request.method !== 'GET') {
        return;
    }
    
    // Skip API calls (let them go to network)
    if (event.request.url.includes('game-api.php') || 
        event.request.url.includes('ai-assistant.php')) {
        return;
    }
    
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // If successful, clone response and cache it
                if (response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            })
            .catch(() => {
                // If network fails, try cache
                return caches.match(event.request);
            })
    );
});

// Background sync for offline score saving
self.addEventListener('sync', (event) => {
    if (event.tag === 'save-score') {
        event.waitUntil(syncScores());
    }
});

// Sync scores when back online
async function syncScores() {
    try {
        // Get pending scores from IndexedDB or localStorage
        // This is a placeholder for actual implementation
        const pendingScores = JSON.parse(localStorage.getItem('pendingScores') || '[]');
        
        for (const score of pendingScores) {
            await fetch('./game-api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(score)
            });
        }
        
        // Clear pending scores after successful sync
        localStorage.removeItem('pendingScores');
        
    } catch (error) {
        console.error('Score sync failed:', error);
    }
}