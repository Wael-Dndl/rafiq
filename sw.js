// ==================== Service Worker v4.0 ====================
const CACHE_VERSION = 'rafiq-v18';
const CACHE_ASSETS = 'rafiq-assets-v18';
const CACHE_CDN = 'rafiq-cdn-v18';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.png',
  './css/style.css',
  './js/app.js',
  './js/database.js',
  './js/utils.js',
  './js/navigation.js',
  './js/tasks.js',
  './js/quran.js',
  './js/sources.js',
  './js/cards.js',
  './js/ai.js',
  './js/search.js',
  './js/stats.js',
  './js/backup.js'
];

const CDN_ASSETS = [
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

// ==================== Install ====================
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_ASSETS).then(cache => cache.addAll(CORE_ASSETS)),
      caches.open(CACHE_CDN).then(cache => cache.addAll(CDN_ASSETS).catch(() => {}))
    ])
  );
  self.skipWaiting();
});

// ==================== Activate ====================
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(k => ![CACHE_ASSETS, CACHE_CDN].includes(k)).map(k => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

// ==================== Fetch ====================
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // لا تخزّن طلبات Gemini API
  if (url.hostname === 'generativelanguage.googleapis.com') return;

  // لا تخزّن طلبات alquran.cloud أو everyayah.com (ديناميكية)
  if (url.hostname === 'api.alquran.cloud' || url.hostname === 'everyayah.com') return;

  // assets من CDN (pdf.js)
  if (url.hostname === 'cdnjs.cloudflare.com') {
    event.respondWith(
      caches.open(CACHE_CDN).then(cache => cache.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          if (response.ok) cache.put(event.request, response.clone());
          return response;
        });
      }))
    );
    return;
  }

  // باقي الطلبات: cache-first
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response.ok && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_ASSETS).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

// ==================== رسائل من التطبيق ====================
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
