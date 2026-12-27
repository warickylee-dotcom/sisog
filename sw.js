/* sw.js - Berkas aplikasi disimpan di perangkat. Data dari server tidak pernah disimpan di sini.
   Naikkan VERSI dan angka ?v= di index.html serta daftar ASET setiap kali berkas frontend diubah. */
const VERSI = 'sisog-1.4.0';
const ASET = ['./', './index.html', './manifest.json', './css/app.css?v=1.4.0', './js/config.js', './js/ikon.js?v=1.4.0', './js/inti.js?v=1.4.0', './js/bagian.js?v=1.4.0', './js/hal-akun.js?v=1.4.0', './js/hal-task.js?v=1.4.0', './js/hal-harian.js?v=1.4.0', './js/hal-kelola.js?v=1.4.0', './js/kode-pengirim.js?v=1.4.0', './js/hal-atur.js?v=1.4.0', './js/app.js?v=1.4.0', './img/login.webp', './img/ikon-192.png', './img/ikon.svg', './fonts/jakarta.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sisog-') && x !== VERSI && x !== 'sisog-media' && x !== 'sisog-ikon').map(x => caches.delete(x)))).then(() => self.clients.claim())); });
/* Logo yang diganti lewat Studio: ikon dan manifest disajikan dari simpanan 'sisog-ikon'. */
const IKON = /\/(manifest\.json|img\/(ikon-192|ikon-512|ikon-maskable|apple)\.png)$/;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (IKON.test(u.pathname) && !u.searchParams.has('asli')) { e.respondWith(caches.open('sisog-ikon').then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })))); return; }
  const segar = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(VERSI).then(c => c.put(e.request, k)); } return r; });
  if (e.request.mode === 'navigate' || u.pathname.endsWith('config.js')) { e.respondWith(segar.catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))); return; }
  e.respondWith(caches.match(e.request).then(r => { if (r) { segar.catch(() => { }); return r; } return segar; }));
});
