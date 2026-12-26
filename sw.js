/* sw.js - Berkas aplikasi disimpan di perangkat. Data dari server tidak pernah disimpan di sini.
   Naikkan VERSI setiap kali berkas frontend diubah. */
const VERSI = 'sisog-1.0.0';
const ASET = ['./', './index.html', './manifest.json', './css/app.css', './js/config.js', './js/ikon.js', './js/inti.js', './js/bagian.js', './js/hal-akun.js', './js/hal-task.js', './js/hal-harian.js', './js/hal-kelola.js', './js/app.js', './img/login.webp', './img/ikon-192.png', './img/ikon.svg', './fonts/jakarta.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sisog-') && x !== VERSI && x !== 'sisog-media').map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const segar = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(VERSI).then(c => c.put(e.request, k)); } return r; });
  if (e.request.mode === 'navigate' || u.pathname.endsWith('config.js')) { e.respondWith(segar.catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))); return; }
  e.respondWith(caches.match(e.request).then(r => { if (r) { segar.catch(() => { }); return r; } return segar; }));
});
