/**
 * Studio.gs - Tampilan aplikasi yang diatur Superadmin: identitas, halaman login, tema, widget, dan menu.
 */
var AKSI = AKSI || {};
function gabung_(a, b) { var o = Object.assign({}, a); Object.keys(b || {}).forEach(function (k) { o[k] = a[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? gabung_(a[k], b[k]) : b[k]; }); return o; }
function studioTerbit_() { var r = DB.all('Studio').filter(function (x) { return x.status === 'Terbit'; }).pop(); return gabung_(STUDIO_BAWAAN, r ? j_(r.konfigurasi, {}) : {}); }
AKSI['publik.tampilan'] = { pub: true, cache: ['data'], fn: function () { var s = studioTerbit_(); return { nama: s.nama, panjang: s.panjang, tagline: s.tagline, logo: s.logo, ikon: s.ikon, login: s.login, tema: s.tema }; } };
/** Media halaman login bersifat publik, tetapi hanya berkas yang sedang dipakai di versi terbit. */
AKSI['publik.media'] = { pub: true, fn: function (ctx, p) { var st = studioTerbit_(); if (!(st.login.media || []).concat(st.ikon || []).some(function (m) { return m.id === p.id; })) throw galat_('TIDAK_ADA', 'Media tidak ditemukan.'); return media_(p.id); } };
function media_(id) { var k = 'media_' + id, c = CacheX.get(k); if (c) return c; var b = DriveApp.getFileById(id).getBlob(), o = { mime: b.getContentType(), b64: Utilities.base64Encode(b.getBytes()) }; CacheX.put(k, o, 21600); return o; }
AKSI['studio.media'] = { izin: 'studio', fn: function (ctx, p) { var i = DriveApp.getFileById(String(p.id)).getParents(), f = folder_(['Studio']).getId(), ok = false; while (i.hasNext()) if (i.next().getId() === f) ok = true; if (!ok) throw galat_('DITOLAK', 'Berkas bukan media Studio.'); return media_(p.id); } };
AKSI['studio.unggah'] = { tulis: true, tanpaKunci: true, izin: 'studio', siap: function (ctx, p) { var b = p.berkas || {}, gerak = /^(image\/gif|video\/mp4|image\/webp)$/.test(b.mime); return simpanBerkas_(b, folder_(['Studio']), gerak ? 5 : 2, /^(image\/(jpeg|png|webp|gif)|video\/mp4)$/); }, fn: function (ctx, p) { return { id: ctx.siap.id, nama: ctx.siap.nama, mime: p.berkas.mime }; } };
/** Lengkapi logo terbit dengan gambar 512 piksel untuk ikon aplikasi. Hanya jika belum ada, dan logonya sendiri tidak berubah. */
AKSI['studio.ikon'] = { tulis: true, sa: true, fn: function (ctx, p) {
  var r = DB.all('Studio').filter(function (x) { return x.status === 'Terbit'; }).pop(), c = r ? j_(r.konfigurasi, {}) : {}; if (!c.logo || (c.ikon && c.ikon.id) || c.logo.length !== p.panjang) return false;
  var i = DriveApp.getFileById(String(p.id)), t = i.getParents(), f = folder_(['Studio']).getId(), ok = false; while (t.hasNext()) if (t.next().getId() === f) ok = true; if (!ok) throw galat_('DITOLAK', 'Berkas bukan media Studio.');
  c.ikon = { id: String(p.id), nama: 'ikon-aplikasi.png', mime: 'image/png' }; DB.update('Studio', r.id, { konfigurasi: c }); audit_('lengkapi_ikon', r.id, {}); return true;
} };
AKSI['studio.list'] = { izin: 'studio', cache: ['data'], fn: function () { return DB.all('Studio').slice(-20).reverse().map(function (s) { var o = rapi_(s); o.konfigurasi = gabung_(STUDIO_BAWAAN, j_(s.konfigurasi, {})); return o; }); } };
function cekWarna_(o, k) { if (o && o[k] !== undefined && !/^#[0-9A-Fa-f]{6}$/.test(o[k])) throw galat_('VALIDASI', 'Kode warna tidak valid.'); }
AKSI['studio.simpan'] = { tulis: true, izin: 'studio', fn: function (ctx, p) {
  var c = p.konfigurasi || {}; ['aksen', 'tombol'].forEach(function (k) { cekWarna_(c.tema, k); }); ['latar1', 'latar2'].forEach(function (k) { cekWarna_(c.login, k); });
  if (c.ikon && !(c.ikon.id && /^image\/png$/.test(c.ikon.mime))) throw galat_('VALIDASI', 'Ikon tidak valid.'); if (c.logo && !/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+\/=]+$/.test(c.logo)) throw galat_('VALIDASI', 'Logo tidak valid.'); if (!String(c.nama || '').trim()) throw galat_('VALIDASI', 'Nama aplikasi wajib diisi.'); if (JSON.stringify(c).length > 46000) throw galat_('VALIDASI', 'Konfigurasi terlalu besar. Gunakan logo yang lebih kecil.');
  var semua = DB.all('Studio'), d = semua.filter(function (s) { return s.status === 'Draf'; }).pop(), v = semua.reduce(function (m, s) { return Math.max(m, num_(s.versi)); }, 0);
  if (d) DB.update('Studio', d.id, { konfigurasi: c, oleh: ctx.u.id, waktu: now_() }); else d = DB.insert('Studio', { id: id_('V'), versi: v + 1, konfigurasi: c, status: 'Draf', oleh: ctx.u.id, waktu: now_() });
  if (p.terbit) { semua.forEach(function (s) { if (s.status === 'Terbit') DB.update('Studio', s.id, { status: 'Arsip' }); }); DB.update('Studio', d.id, { status: 'Terbit' }); audit_('terbitkan_studio', d.id, { versi: d.versi, samakan: !!p.samakan }); }
  // Hanya jika diminta: orang yang mengatur tampilan sendiri dikembalikan ke tampilan Studio.
  if (p.terbit && p.samakan && ctx.u.peran === SA) DB.all('Preferensi').forEach(function (x) { var d1 = j_(x.data, {}); if (d1.tema || d1.widget) { delete d1.tema; delete d1.widget; DB.update('Preferensi', x.id, { data: d1 }); } }); return { id: d.id, versi: d.versi };
} };
/** Lihat aplikasi seperti yang dilihat seorang staff. Hanya membaca, hanya Superadmin, dan isi chat tidak pernah dibuka. */
var LIHAT_BOLEH = ['boot', 'task.list', 'task.detail', 'pengumuman.list', 'absen.saya', 'absen.rekap', 'izin.list', 'pengajuan.list', 'rutin.list', 'template.list', 'foto.semua', 'dok.data', 'laporan.rekap', 'lokasi.list', 'kontak.list', 'unduh.qr'];
AKSI['studio.lihat'] = { sa: true, fn: function (ctx, p) {
  var u = userAktif_(p.user_id, 'Staff'), saya = _CTX; pramuatTabel_((p.calls || []).map(function (c) { return c.aksi; }));
  return (p.calls || []).slice(0, 10).map(function (c) {
    var a = AKSI[c.aksi]; if (c.aksi === 'chat.ruang' || c.aksi === 'notif.list') return { ok: true, data: [] };
    if (!a || LIHAT_BOLEH.indexOf(c.aksi) < 0) return { ok: false, error: { kode: 'LIHAT', pesan: 'Bagian ini tidak dibuka dalam mode pratinjau.' } };
    try { if (a.izin && ![].concat(a.izin).some(function (k) { return punyaIzin_(u, k); })) throw galat_('DITOLAK', 'Akun ini tidak memiliki akses.'); _CTX = { u: u }; return { ok: true, data: a.fn(_CTX, c.data || {}) }; }
    catch (e) { return { ok: false, error: { kode: e.kode || 'SERVER', pesan: e.kode ? e.message : 'Data tidak dapat dibuka.' } }; } finally { _CTX = saya; }
  });
} };
AKSI['studio.pulihkan'] = { tulis: true, izin: 'studio', fn: function (ctx, p) { var s = DB.get('Studio', p.id); if (!s) throw galat_('TIDAK_ADA', 'Versi tidak ditemukan.'); DB.all('Studio').forEach(function (x) { if (x.status === 'Terbit') DB.update('Studio', x.id, { status: 'Arsip' }); }); DB.update('Studio', s.id, { status: 'Terbit', waktu: now_() }); audit_('pulihkan_studio', s.id, { versi: s.versi }); return true; } };

/** QR untuk membuka aplikasi di HP. Alamat diambil dari pengaturan, bukan dari browser. */
AKSI['unduh.qr'] = { cache: ['data'], fn: function () { var u = linkApp_(''); if (!u) return { url: '', qr: '' }; var q = qrcode(0, 'M'); q.addData(u); q.make(); return { url: u, qr: q.createDataURL(6, 12) }; } };
