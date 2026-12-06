const CACHE_NAME = 'karyasula-absensi-shell-v3-ksi-logo-history';
const APP_SHELL = ['./absensi.html', './manifest-absensi.webmanifest', './logo%20ksl.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
// Cache hanya shell aplikasi dan logo. Data absensi tetap diambil langsung dari Supabase.
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (['/absensi.html','/manifest-absensi.webmanifest','/logo ksl.png'].some(path => url.pathname.endsWith(path))) {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => caches.match(request)));
  }
});
