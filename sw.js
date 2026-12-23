const V = 'meu-c3-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('meu-c3-') && k !== V).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const save = r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(V).then(c => c.put(req, copy)); } return r; };
  // A página busca a rede primeiro (para atualizar) e usa a cópia guardada sem internet
  if (req.mode === 'navigate') e.respondWith(fetch(req).then(save).catch(() => caches.match(req, {ignoreSearch: true}).then(h => h || caches.match('index.html'))));
  else e.respondWith(caches.match(req).then(h => h || fetch(req).then(save)));
});
