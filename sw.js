/* sw.js - Berkas aplikasi disimpan di perangkat. Data dari server tidak pernah disimpan di sini.
   Naikkan VERSI dan angka ?v= di index.html serta daftar ASET setiap kali berkas frontend diubah. */
const VERSI = 'sisog-2.1.0';
const ASET = ['./', './index.html', './manifest.json', './css/app.css?v=2.1.0', './js/config.js', './js/ikon.js?v=2.1.0', './js/inti.js?v=2.1.0', './js/bagian.js?v=2.1.0', './js/hal-akun.js?v=2.1.0', './js/hal-task.js?v=2.1.0', './js/hal-harian.js?v=2.1.0', './js/hal-rencana.js?v=2.1.0', './js/hal-tim.js?v=2.1.0', './js/hal-kas.js?v=2.1.0', './js/hal-kelola.js?v=2.1.0', './js/hal-lain.js?v=2.1.0', './js/hal-jadwal.js?v=2.1.0', './js/kode-pengirim.js?v=2.1.0', './js/hal-atur.js?v=2.1.0', './js/app.js?v=2.1.0', './img/login.webp', './img/ikon-192.png', './img/ikon.svg', './fonts/jakarta.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(ASET.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('sisog-') && x !== VERSI && x !== 'sisog-media' && x !== 'sisog-ikon').map(x => caches.delete(x)))).then(() => self.clients.claim())); });
/* Pengingat absen yang diketuk membuka halaman Absensi. */
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const u = './' + (e.notification.data || ''); return l.length ? l[0].focus().then(w => w && w.navigate ? w.navigate(u).catch(() => { }) : 0) : self.clients.openWindow(u); })); });
/* Logo yang diganti lewat Studio: ikon dan manifest disajikan dari simpanan 'sisog-ikon'. */
const IKON = /\/(manifest\.json|img\/(ikon-192|ikon-512|ikon-maskable|apple)\.png)$/;
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (IKON.test(u.pathname) && !u.searchParams.has('asli')) { e.respondWith(caches.open('sisog-ikon').then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true })))); return; }
  if (u.pathname.includes('/api/')) return;
  /* Berkas aplikasi langsung dibuka dari perangkat. Berkas bernomor versi tidak perlu diperiksa ulang, sedangkan halaman dan config.js diperbarui di belakang. */
  const nav = e.request.mode === 'navigate', kunci = nav ? './index.html' : e.request, tetap = u.searchParams.has('v') || /\/(fonts|vendor|img)\//.test(u.pathname);
  e.respondWith(caches.open(VERSI).then(c => c.match(kunci).then(r => {
    if (r && tetap) return r;
    const segar = fetch(e.request, nav || tetap ? undefined : { cache: 'no-cache' }).then(x => { if (x.ok && !x.redirected && (!nav || u.pathname.endsWith('/') || u.pathname.endsWith('index.html'))) return c.put(kunci, x.clone()).then(() => x); return x; });
    if (r) { e.waitUntil(segar.catch(() => { })); return r; }
    return segar.catch(() => nav ? c.match('./index.html') : Response.error());
  })));
});
