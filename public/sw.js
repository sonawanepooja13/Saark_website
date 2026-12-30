/* SAARK site cache. Raise VERSION to clear every visitor's cache after replacing pictures under the same names. */
const VERSION = 'saark-v1';
const DAY = 864e5;
const KEEP = /^\/(assets|motion|catalogue|images|fonts|icons)\/|\.(webp|avif|png|jpe?g|svg|woff2|glb|gltf|bin|ktx2)$/;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  // Pages always come from the server, so new content shows at once.
  if (req.mode === 'navigate' || !KEEP.test(url.pathname)) return;
  // Code files carry a content hash in their name: once stored they never change.
  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => hit || fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }))));
    return;
  }
  // Pictures, 3D files and film frames: shown from the device at once, and checked with the server at most once a day.
  e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => {
    const fresh = fetch(req).then((res) => (res.status === 200 ? stamp(res).then((r) => { c.put(req, r.clone()); return r; }) : res)).catch(() => hit || Response.error());
    if (!hit) return fresh;
    if (Date.now() - Number(hit.headers.get('x-saark-at') || 0) > DAY) e.waitUntil(fresh);
    return hit;
  })));
});

/** Notes when a file was stored, so it is checked again after a day. */
function stamp(res) {
  return res.blob().then((body) => { const h = new Headers(res.headers); h.set('x-saark-at', String(Date.now())); return new Response(body, { status: 200, statusText: res.statusText, headers: h }); });
}
