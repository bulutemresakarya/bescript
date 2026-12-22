/* Sosyal Panel service worker: uygulama kabuğu (sayfa + ikonlar) ağdan, ağ yoksa önbellekten; API istekleri
   (başka köken) hiç önbelleğe alınmaz — çevrimdışı veri sayfanın kendi localStorage kopyasından gelir.
   Bildirim: sunucu/bildirim.js Web Push gönderir → burada gösterilir, dokununca panel açılır. */
const SURUM = 'sosyal-panel-v2';
const KABUK = ['./', './stil.css?v=2', './panel.js?v=2', './manifest.webmanifest', './ikon-192.png', './ikon-512.png', './rozet-96.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((x) => x !== SURUM).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).then((c) => {
    if (c.ok) { const kopya = c.clone(); caches.open(SURUM).then((x) => x.put(e.request, kopya)); }
    return c;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((c) => c || caches.match('./'))));
});

self.addEventListener('push', (e) => {
  let v = {};
  try { v = e.data.json(); } catch (er) { v = { baslik: 'Sosyal Panel', metin: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(v.baslik || 'Sosyal Panel', {
    body: v.metin || '', icon: 'ikon-192.png', badge: 'rozet-96.png', tag: v.etiket, renotify: !!v.etiket,
    data: { adres: v.adres || '/sosyal-panel/#bugun' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const adres = new URL(e.notification.data.adres, self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => {
    for (const c of l) if (c.url.startsWith(self.registration.scope)) { c.navigate(adres); return c.focus(); }
    return self.clients.openWindow(adres);
  }));
});
