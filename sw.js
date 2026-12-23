// JobTrack: works offline, and receives messages shared from WhatsApp, Viber and other apps.
const V = 'jt-5', FILES = ['./', 'index.html', 'app.css', 'app.js', 'credit.js', 'exceljs.min.js', 'qrcode.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== 'jt-share').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) { e.respondWith(share(e.request)); return; }
  if (e.request.method !== 'GET') return;
  // newest version when GitHub answers, the saved copy when it is down or there is no internet
  e.respondWith(fetch(e.request).then(r => {
    if (!r.ok) return saved(e.request).then(o => o || r);
    const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r;
  }).catch(() => saved(e.request).then(o => o || caches.match('index.html'))));
});
const saved = q => caches.match(q, { ignoreSearch: true });
async function share(req) {
  const f = await req.formData(), c = await caches.open('jt-share');
  for (const k of await c.keys()) await c.delete(k);
  const files = f.getAll('files').filter(x => x && x.size);
  const text = [f.get('title'), f.get('text'), f.get('url')].filter(Boolean).join('\n');
  await c.put('share-text', new Response(JSON.stringify({ text, files: files.map(x => ({ name: x.name, type: x.type })) })));
  for (let i = 0; i < files.length; i++) await c.put('share-file-' + i, new Response(files[i]));
  return Response.redirect('./index.html#share', 303);
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./index.html')));
});
