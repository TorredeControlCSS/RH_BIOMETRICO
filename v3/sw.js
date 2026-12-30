/* El panel v3 pasó a la dirección oficial (../). Este service worker se retira solo:
   borra lo guardado, se da de baja y lleva las pestañas abiertas a la dirección nueva. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('rhv3-')).map(k => caches.delete(k)));
    await self.registration.unregister();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => { try { c.navigate(new URL('../', self.registration.scope).href); } catch (_) {} });
  })());
});
