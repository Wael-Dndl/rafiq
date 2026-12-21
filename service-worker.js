const CACHE_NAME = 'rafiq-v1.1';

// عند التثبيت: احذف كل الكاشات القديمة فوراً
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k))))
  );
});

// عند التنشيط: سيطر على كل الصفحات
self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// اجلب الملفات الجديدة دائماً من الشبكة (ولا تعتمد على الكاش القديم)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
