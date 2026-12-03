/* حسابداری آسان — Service Worker کاملاً آفلاین‌محور */
const CACHE = 'hesabdari-asan-v354-offline';
const ASSETS = [
  './',
  './index.html',
  './css/app.css',
  './js/storage.js',
  './js/utils.js',
  './js/app.js',
  './js/tests.js',
  './js/report.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './libs/fontawesome.min.css',
  './libs/exceljs.min.js',
  './libs/FileSaver.min.js',
  './libs/html2canvas.min.js',
  './libs/jspdf.umd.min.js',
  './libs/papaparse.min.js',
  './fonts/vazirmatn.css',
  './fonts/Vazirmatn-Regular.woff2',
  './fonts/Vazirmatn-Medium.woff2',
  './fonts/Vazirmatn-SemiBold.woff2',
  './fonts/Vazirmatn-Bold.woff2',
  './fonts/shabnam.css',
  './fonts/Shabnam-FD.woff2',
  './fonts/Shabnam-Medium-FD.woff2',
  './fonts/Shabnam-Bold-FD.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          cache.add(url).catch(() => {
            /* نادیده گرفتن خطا — بدون نیاز به شبکه */
          })
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* استراتژی: فقط کش — بدون وابستگی به شبکه */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      /* اگر در کش نبود، سعی در شبکه (اختیاری) — شکست = پاسخ خالی امن */
      return fetch(e.request).then((res) => {
        if (res && res.ok && e.request.url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(e.request, copy)).catch(() => {});
        }
        return res;
      }).catch(() => {
        if (e.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
