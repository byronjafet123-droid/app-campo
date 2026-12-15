// App de campo · guarda una copia del programa para que abra aunque no haya señal.
// Los datos NO pasan por aquí: viven en el teléfono (IndexedDB) y en la nube (Firestore).
const CACHE = 'app-campo-v13';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Primero intenta internet (así llegan las actualizaciones); si no hay señal, usa la copia guardada.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // Solo se guarda copia del programa, de las letras y de las librerías; la nube (Firestore, inicio de sesión) pasa directo.
  if (u.origin !== location.origin && !['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(u.hostname)) return;
  e.respondWith(
    fetch(e.request, new URL(e.request.url).origin === location.origin ? {cache: 'no-cache'} : {}).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});
