/* Mi RH · service worker
   · La app (esta página e íconos) queda guardada: abre aunque no haya señal.
   · Los datos publicados (rh_*.json) se piden siempre a la red; sin red, la última copia.
   · El servidor (script.google.com) nunca se guarda: lo maneja la cola de la app. */
const VERSION = 'mirh-2027-01-01e';
const APP = ['./', './index.html', './manifest.json', '../icons/icon-192.png', '../icons/icon-512.png', '../favicon.ico'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && /^mirh-/.test(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const esDato = /\/rh_[^/]*\.json$|\/rh_persona\/|ue_coordenadas\.json$/.test(url.pathname);
  const clave = esDato ? url.origin + url.pathname : req;
  e.respondWith(fetch(req).then(res => {
    if (res && res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(clave, c)); }
    return res;
  }).catch(() => caches.match(clave).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
