const CACHE = 'mystique-aes-v1';
const ARCHIVOS = [
  './', 'index.html', 'favicon.ico', 'css/estilos.css',
  'js/cifrado.js', 'js/app.js', 'js/inapp.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves
        .filter(k => k.startsWith('mystique-aes-') && k !== CACHE)
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero internet (para recibir actualizaciones); si no hay, la copia guardada
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('.apk')) return;

  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copia = res.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia)));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || Response.error()))
  );
});