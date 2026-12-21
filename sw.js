/* Teilen – Offline-Cache */
const V = 'teilen-v10';
const SHELL = ['./', 'index.html', 'app.js', 'lib.js', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'vendor/jspdf.umd.min.js', 'vendor/pdf.min.js', 'vendor/pdf.worker.min.js', 'vendor/jspdf.plugin.autotable.min.js',
  'tess/tesseract.min.js', 'tess/worker.min.js', 'tess/tesseract-core-simd-lstm.wasm.js', 'tess/tesseract-core-lstm.wasm.js', 'tess/deu-traineddata-gz.b64.txt'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // „Teilen an Teilen“ (Android): Datei annehmen, zwischenspeichern, App öffnen
  if (e.request.method === 'POST' && u.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData();
        const f = fd.getAll('bon').find((x) => x && x.size) || null;
        if (f) { const c = await caches.open('teilen-share'); await c.put('shared-bon', new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream', 'x-name': encodeURIComponent(f.name || 'bon') } })); }
      } catch (err) {}
      return Response.redirect(new URL('./?shared=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET') return;
  const own = u.origin === location.origin;
  const sdk = u.hostname === 'www.gstatic.com' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (own && u.pathname.endsWith('/version.json')) return; // immer frisch vom Server
  if (!own && !sdk) return; // Firestore-Verkehr nicht anfassen
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: own && e.request.mode === 'navigate' });
    const net = fetch(e.request).then((r) => { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(() => hit || (e.request.mode === 'navigate' ? c.match('index.html') : undefined));
    return hit || net;
  }));
});
