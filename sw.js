// 인터넷이 되면 늘 새 것을 받고, 안 될 때만 지난번에 받은 것을 연다
const C = 'word-puzzle';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = u.origin + u.pathname; // ?d= 이 달라도 같은 페이지다
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, copy))); } return r; }).catch(() => caches.match(key).then(r => r || Response.error())));
});
