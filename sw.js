/* Life OS — service worker.
   BUILD é carimbado por publicar.js e precisa mudar a cada publicação: é isso que faz o navegador instalar a versão nova. */
const BUILD = '20261210-110926';
const SHELL = 'lifeos-shell-' + BUILD;
const PRECACHE = ['./', './index.html', './vendor/fonts/fonts.css', './vendor/fonts/inter-latin-wght-normal.woff2', './manifest.webmanifest', './icon-192.png', './apple-touch-icon.png', './vendor/leaflet/leaflet.js', './vendor/leaflet/leaflet.css'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(SHELL);
    // cache:'reload' ignora o cache HTTP: o que fica guardado é mesmo a versão publicada agora
    await Promise.allSettled(PRECACHE.map(async u => { const r = await fetch(new Request(u, { cache: 'reload' })); if (r && r.ok) await c.put(u, r); }));
    self.skipWaiting(); // trocar o worker não mexe nos dados; o recarregamento da página é decidido pelo app
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('lifeos-shell-') && k !== SHELL) await caches.delete(k); // não toca em 'lifeos-fotos'
    await self.clients.claim();
    const cs = await self.clients.matchAll({ type: 'window' });
    cs.forEach(c => c.postMessage({ type: 'SW_ACTIVATED', build: BUILD }));
  })());
});

self.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'SKIP_WAITING') self.skipWaiting(); if (d.type === 'GET_BUILD' && e.source) e.source.postMessage({ type: 'BUILD', build: BUILD }); });

async function netFirst(req) {
  try {
    const r = await fetch(req.url, { cache: 'no-cache' }); // revalida sempre: nunca devolve HTML velho se houver rede
    if (r && r.ok) { const c = await caches.open(SHELL); c.put('./index.html', r.clone()); }
    return r;
  } catch {
    const cache = await caches.open(SHELL);
    return (await cache.match('./index.html')) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
  }
}
async function swr(req) {
  const c = await caches.open(SHELL), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && r.ok && r.type === 'basic') c.put(req, r.clone()); return r; }).catch(() => null);
  return hit || (await net) || Response.error();
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== location.origin) return; // Supabase, mapas etc.: direto na rede
  if (/\/(version\.json|sw\.js)$/.test(u.pathname)) { e.respondWith(fetch(r, { cache: 'no-store' })); return; }
  if (r.mode === 'navigate' || /\/index\.html$/.test(u.pathname)) { e.respondWith(netFirst(r)); return; }
  e.respondWith(swr(r));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './index.html';
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (cs.length) return cs[0].focus();
    return self.clients.openWindow(url);
  })());
});
