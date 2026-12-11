const CACHE_NAME = 'app-pwa-cache-v1';

// Daftar file inti yang akan disimpan untuk akses offline/cepat
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json'
  // Tambahkan file CSS, JS, atau gambar lokal kamu di sini jika ada, contoh:
  // './style.css',
  // './app.js'
];

// 1. Proses Install: Menyimpan aset ke dalam Cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// 2. Proses Activate: Membersihkan cache versi lama jika ada pembaruan
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Proses Fetch: Strategi Network-First (Utamakan data terbaru, gunakan cache jika offline)
self.addEventListener('fetch', (event) => {
  // Hanya tangani request GET
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Simpan salinan respons terbaru ke cache
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => {
        // Jika internet mati, ambil dari cache
        return caches.match(event.request);
      })
  );
});
