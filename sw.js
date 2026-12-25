/* Hors ligne : conserve uniquement la page de l'application. Aucune donnée personnelle n'est mise en cache ici
   (elles restent dans le stockage du navigateur). Réseau d'abord : une nouvelle version est toujours prise dès qu'on est en ligne. */
const CACHE = 'triathlon-coquille-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok && (r.mode === 'navigate' || /\.(webmanifest|png)$/.test(r.url))) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(r, copy));
        }
        return res;
      })
      .catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./') : undefined))),
  );
});
