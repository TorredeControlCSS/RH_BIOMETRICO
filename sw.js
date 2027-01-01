/* Panel RH v3 · service worker
   · La aplicación (esta página, íconos, plantilla) queda guardada: abre aunque falle la red.
   · Los datos publicados (rh_*.json) se piden siempre a la red; si no hay red, se usa la
     última copia guardada.
   · Las llamadas al servidor (script.google.com) nunca se guardan: las maneja la cola. */
const VERSION = 'rh-2027-01-01d';
const APP = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './favicon.ico'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});
// Solo se borran las copias de este panel: el dominio comparte la caché con SIGUELO y los demás tableros.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && /^rh(v3)?-/.test(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // servidor y librerías: directo
  if (/\/(mis_tiempos|panel_anterior)\.html$|\/app\.js$|\/v3\/|\/herramientas\/|\/mi\/|\/videos\//.test(url.pathname)) return;    // otras páginas del sitio: sin tocar
  const esDato = /\/rh_[^/]*\.json$|\/rh_persona\//.test(url.pathname);
  const clave = esDato ? url.origin + url.pathname : req;                     // sin el ?v= para la copia de respaldo
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(clave, copia)); }
      return res;
    }).catch(() => caches.match(clave).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
