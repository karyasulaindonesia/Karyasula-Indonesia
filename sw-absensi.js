const CACHE_NAME = 'karyasula-absensi-shell-v2';
const APP_SHELL = ['./absensi.html', './manifest-absensi.webmanifest', './icon-absensi.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
// Cache hanya tampilan aplikasi; Supabase, autentikasi, dan data absensi tetap meminta jaringan.
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (['/absensi.html','/manifest-absensi.webmanifest','/icon-absensi.svg'].some(path => url.pathname.endsWith(path))) {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      return response;
    }).catch(() => caches.match(request)));
  }
});
