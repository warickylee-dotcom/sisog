/* inti.js - Mesin aplikasi: pembuat HTML aman, klien API, cache data, router, dan komponen dasar. */
'use strict';
/* Mode lihat: aplikasi dibuka di dalam pratinjau Studio sebagai seorang staff. Penyimpanan browser diganti penyimpanan sementara agar sesi asli tidak tersentuh. */
const LIHAT = window.parent !== window && /[?&]lihat=/.test(location.search);
if (LIHAT) ['localStorage', 'sessionStorage'].forEach(n => { const m = {}; ['getItem', 'setItem', 'removeItem', 'clear'].forEach((f, i) => Object.defineProperty(m, f, { value: [k => Object.prototype.propertyIsEnumerable.call(m, k) ? m[k] : null, (k, v) => { m[k] = String(v); }, k => { delete m[k]; }, () => { }][i] })); Object.defineProperty(window, n, { configurable: true, value: m }); });
/* ---------- HTML aman: semua nilai di-escape otomatis kecuali hasil h`` ---------- */
function Hx(s) { this.s = s; } Hx.prototype.toString = function () { return this.s; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isiH = v => v == null || v === false || v === true ? '' : v instanceof Hx ? v.s : Array.isArray(v) ? v.map(isiH).join('') : esc(v);
const h = (t, ...v) => new Hx(t.reduce((o, s, i) => o + isiH(v[i - 1]) + s));
const $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => [...(e || document).querySelectorAll(s)];
const ik = (n, c) => new Hx(`<svg class="ik ${c || ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`);
const ketuk = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const jeda = ms => new Promise(r => setTimeout(r, ms));
const num = v => parseFloat(v) || 0;

/* ---------- Waktu (server mengirim teks waktu kantor WIB) ---------- */
const OFS = 7 * 3600000; let _selisih = 0;
const kini = () => Date.now() + _selisih, wkt = ms => new Date(ms + OFS).toISOString().slice(0, 19).replace('T', ' '), hariIni = () => wkt(kini()).slice(0, 10);
const keMs = s => { if (!s) return 0; const [d, j] = String(s).replace('T', ' ').split(' '), a = d.split('-').map(Number), b = (j || '00:00').split(':').map(Number); return Date.UTC(a[0], a[1] - 1, a[2], b[0], b[1], b[2] || 0) - OFS; };
const geser = (tgl, n) => wkt(keMs(tgl + ' 12:00') + n * 864e5).slice(0, 10);
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HR = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const dow = tgl => new Date(keMs(tgl + ' 12:00') + OFS).getUTCDay();
const tglP = s => { if (!s) return '-'; if (s.startsWith('9999')) return 'Tanpa batas'; const a = s.slice(0, 10).split('-'); return +a[2] + ' ' + BLN[a[1] - 1].slice(0, 3) + (a[0] === hariIni().slice(0, 4) ? '' : ' ' + a[0]); };
const tglL = s => { const a = s.slice(0, 10).split('-'); return HR[dow(s.slice(0, 10))] + ', ' + +a[2] + ' ' + BLN[a[1] - 1] + ' ' + a[0]; };
const jamP = s => (s || '').slice(11, 16), tglJam = s => s && s.startsWith('9999') ? 'Tanpa batas waktu' : s ? tglP(s) + ', ' + jamP(s) : '-';
const lalu = s => { const d = (kini() - keMs(s)) / 60000; return d < 1 ? 'Baru saja' : d < 60 ? Math.floor(d) + ' menit lalu' : s.slice(0, 10) === hariIni() ? 'Hari ini, ' + jamP(s) : s.slice(0, 10) === geser(hariIni(), -1) ? 'Kemarin, ' + jamP(s) : tglJam(s); };
const jamT = j => { j = num(j); const m = Math.round(j * 60); return m < 60 ? m + ' menit' : Math.floor(m / 60) + ' jam' + (m % 60 ? ' ' + m % 60 + ' menit' : ''); };

/* ---------- Penyimpanan sesi: mengikuti pilihan Ingat Saya ---------- */
const Simpan = {
  ambil(k) { try { return JSON.parse(sessionStorage.getItem('sisog_' + k) || localStorage.getItem('sisog_' + k)); } catch (e) { return null; } },
  taruh(k, v) { try { (this.awet() ? localStorage : sessionStorage).setItem('sisog_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  awet() { try { return localStorage.getItem('sisog_ingat') === '1'; } catch (e) { return false; } },
  hapus() { try { [localStorage, sessionStorage].forEach(s => Object.keys(s).filter(k => /^sisog_(token|data|boot)/.test(k)).forEach(k => s.removeItem(k))); } catch (e) { } }
};

/* ---------- Klien API ---------- */
class Galat extends Error { constructor(e) { super(e.pesan || 'Terjadi kesalahan.'); this.kode = e.kode; this.kolom = e.kolom; } }
const Muat = { n: 0, mulai() { if (!this.n++) $('#muat').classList.add('on'); }, selesai() { if (--this.n <= 0) { this.n = 0; $('#muat').classList.remove('on'); } } };
const API = {
  token: '', vd: '',
  async panggil(aksi, data, o = {}) {
    const q = { aksi, data: data || {}, token: this.token }; if (o.rid) q.rid = o.rid; if (o.sesudah) q.sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    try {
      const r = await this.kirim(q, o, 0);
      if (r.t) _selisih = r.t - Date.now(); if (r.nq) kuras();
      if (!r.ok) { if (r.error.kode === 'AUTH' && this.token) Sesi.akhir(r.error.pesan); throw new Galat(r.error); }
      return r;
    } finally { if (!o.diam) Muat.selesai(); }
  },
  async kirim(q, o, coba) {
    let r;
    try {
      if (LIHAT) r = await window.parent.SISOG_LIHAT(q);
      else if (window.SISOG_DEMO) r = await window.SISOG_DEMO(q);
      else {
        const url = window.SISOG_CONFIG.GAS_URL; if (!url) throw new Galat({ kode: 'URL', pesan: 'Alamat server belum diisi. Buka js/config.js dan tempel URL Web App.' });
        const c = new AbortController(), t = setTimeout(() => c.abort(), o.batas || 60000);
        const x = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(q), signal: c.signal, redirect: 'follow' }).finally(() => clearTimeout(t));
        r = JSON.parse(await x.text());
      }
    } catch (e) {
      if (e instanceof Galat) throw e;
      /* Aman diulang: aksi tulis membawa rid sehingga server tidak menyimpan dua kali. */
      if (coba < 2) { await jeda(700 * (coba + 1)); return this.kirim(q, o, coba + 1); }
      throw new Galat({ kode: 'JARINGAN', pesan: navigator.onLine === false ? 'Anda sedang offline. Periksa koneksi internet.' : 'Server tidak dapat dihubungi. Periksa koneksi lalu coba lagi.' });
    }
    if (!r.ok && r.error && r.error.kode === 'SERVER_BUSY' && coba < 3) { await jeda(500 * (coba + 1)); return this.kirim(q, o, coba + 1); }
    return r;
  }
};
/* Fitur yang memerlukan backend 1.9 atau lebih baru. */
const versi19 = () => !/^(1\.[0-8]\.|$)/.test((Sesi.b || {}).versi || '');
const kuras = ketuk(() => API.panggil('antrean.kuras', {}, { diam: true }).catch(() => { }), 700);

/* ---------- Data: tampil seketika dari cache, disegarkan di latar ---------- */
const Data = {
  c: {}, jalan: {}, antre: null, epoch: 0, tahan: 0, SEGAR: 30000,
  k: (a, p) => a + '|' + JSON.stringify(p || {}),
  lihat(a, p) { const e = this.c[this.k(a, p)]; return e && e.d; },
  taruh(a, p, d, s) { const k = this.k(a, p); this.c[k] = { d, t: Date.now(), s: s ? this.cap(s) : (this.c[k] || {}).s }; this.simpan(); },
  /* Waktu server saat data diambil, dikurangi sedikit agar tidak ada perubahan yang terlewat. */
  cap: t => wkt(t - 5000),
  /* Gabungkan perubahan ke daftar task yang sudah ada. null = ada task yang belum dikenal, jadi daftar lengkap harus diambil. */
  gabung(l, b) { const m = new Map(l.map(t => [t.id, t])); let u = 0; b.baris.forEach(t => { if (JSON.stringify(m.get(t.id)) !== JSON.stringify(t)) { m.set(t.id, t); u = 1; } }); if (b.ids.some(i => !m.has(i))) return null; return !u && b.ids.length === l.length ? l : b.ids.map(i => m.get(i)); },
  ambil(a, p) {
    const k = this.k(a, p), e = this.c[k];
    if (e) { if (e.basi || Date.now() - e.t > this.SEGAR) this.jaring(a, p, k, true); return Promise.resolve(e.d); }
    return this.jaring(a, p, k, false);
  },
  jaring(a, p, k, latar) {
    if (this.jalan[k] && this.jalan[k].ep === this.epoch && (latar || !this.jalan[k].antre)) return this.jalan[k].pr;
    const ep = this.epoch, e0 = this.c[k], bd = a === 'task.list' && e0 && e0.s && versi19() && !LIHAT, rq = { aksi: bd ? 'task.beda' : a, data: bd ? { sejak: e0.s } : p || {}, latar, k }, pr = new Promise((ok, no) => { if (!this.antre) { this.antre = []; setTimeout(() => this.lepas(), 0); } rq.ok = ok; rq.no = no; this.antre.push(rq); })
      .then(d => {
        if (this.jalan[k] && this.jalan[k].pr === pr) delete this.jalan[k];
        if ((ep !== this.epoch || (latar && this.tahan)) && this.c[k]) return this.c[k].d;   // ada penyimpanan setelah permintaan ini: buang hasil lama
        const l = this.c[k]; if (bd) { d = l && this.gabung(l.d, d); if (!d) { if (l) delete l.s; return this.jaring(a, p, k, latar); } } const beda = !l || (l.d !== d && JSON.stringify(l.d) !== JSON.stringify(d)); this.c[k] = { d, t: Date.now(), s: rq.t && this.cap(rq.t) }; this.simpan(); if (a === 'boot' && beda && Sesi.b) Sesi.segar(d);
        if (latar && beda) Router.diam(k); return d;
      }, e => { if (this.jalan[k] && this.jalan[k].pr === pr) delete this.jalan[k]; if (latar) return null; throw e; });
    this.jalan[k] = { pr, ep, antre: latar === 2 }; return pr;
  },
  /* Semua permintaan baca pada saat yang sama digabung menjadi satu panggilan. */
  async lepas() {
    const q = this.antre, dp = q.filter(x => x.latar !== 2), bl = q.filter(x => x.latar === 2); this.antre = null; while (dp.length) this.kirim(dp.splice(0, 10));
    /* Pengambilan lebih awal (menu yang belum dibuka) dikirim paling banyak dua sekaligus, agar permintaan yang sedang ditunggu pengguna selalu dilayani lebih dulu oleh server. */
    while (bl.length) { const b = bl.splice(0, 10), jl = this.gilir = (this.gilir + 1) % 2; this.latar[jl] = this.latar[jl].then(() => { b.forEach(x => { const j = this.jalan[x.k]; if (j) j.antre = false; }); const s = b.filter(x => { const e = this.c[x.k]; if (!e || e.basi || Date.now() - e.t > 5000) return true; x.ok(e.d); return false; }); return s.length ? this.kirim(s) : 0; }).catch(() => { }); }
  },
  latar: [Promise.resolve(), Promise.resolve()], gilir: 0,
  kirim(b) {
    const diam = b.every(x => x.latar); if (b.length === 1) return API.panggil(b[0].aksi, b[0].data, { diam }).then(r => { b[0].t = r.t; b[0].ok(r.data); }, b[0].no);
    return API.panggil('batch', { calls: b.map(x => ({ aksi: x.aksi, data: x.data })) }, { diam }).then(r => b.forEach((x, i) => { const y = r.data[i]; x.t = r.t; if (y.ok) x.ok(y.data); else { if (y.error.kode === 'AUTH') Sesi.akhir(y.error.pesan); x.no(new Galat(y.error)); } }), e => b.forEach(x => x.no(e)));
  },
  basikan(awal) { Object.keys(this.c).forEach(k => { if (!awal || k.startsWith(awal)) this.c[k].basi = true; }); },
  siapkan(list) { list.forEach(([a, p]) => { const k = this.k(a, p); if (!this.c[k] && !this.jalan[k]) this.jaring(a, p, k, 2); }); },
  simpan: ketuk(() => (window.requestIdleCallback || setTimeout)(() => { if (!API.token) return; /* Halaman didahulukan, rincian task menyusul. Jika penyimpanan HP penuh, simpan lebih sedikit agar aplikasi tetap terbuka seketika. */
    const rt = k => k.startsWith('task.detail'), l = Object.keys(Data.c).filter(k => !/^(chat\.pesan|foto|berkas)/.test(k) && !(/^(laporan|audit)/.test(k) && JSON.stringify(Data.c[k].d).length > 250000)).sort((a, b) => rt(a) - rt(b) || Data.c[b].t - Data.c[a].t); [110, 60, 25].some(n => { const o = {}; l.slice(0, n).forEach(k => { o[k] = Data.c[k]; }); return Simpan.taruh('data', { u: Sesi.id, o }); }); }), 900),
  pulih() { const s = Simpan.ambil('data'); if (s && s.u === Sesi.id) Object.keys(s.o).forEach(k => { this.c[k] = Object.assign(s.o[k], { basi: true, s: undefined }); }); }
};
const Q = (a, p) => Data.ambil(a, p);
/* Tulis. o.sesudah = daftar baca yang ikut dikembalikan dalam panggilan yang sama. */
let _rid = 0;
/* Penyimpanan yang hanya menyentuh datanya sendiri tidak membuat data lain diambil ulang. */
const HANYA = { kas: /^(kas|notif|audit)/, progres: /^progres/, chat: /^(chat|notif)/, notif: /^notif/, harian: /^(harian|notif)/, umum: /^(umum|notif)/, jadwal: /^(jadwal|notif)/ };
/* Penyimpanan yang sedang berjalan. Jendela isian langsung disembunyikan agar bisa lanjut bekerja, dan muncul kembali dengan isinya jika server menolak. */
const Tulis = {
  /* Penyimpanan sejenis dikirim berurutan, sehingga klik cepat berkali-kali tetap tersimpan sesuai urutannya. */
  jalur: {}, kirim: 0, urut(a, f) { const k = a.split('.')[0]; if (/^(auth|chat|sistem|studio|email|migrasi|dok|absen|profil)$/.test(k) || /lampir/.test(a)) return f(); const p = this.jalur[k], n = p ? p.then(f, f) : f(); this.jalur[k] = n; const s = () => { if (this.jalur[k] === n) delete this.jalur[k]; }; n.then(s, s); return n; },
  n: 0, t: 0, tunggu: /^(auth|migrasi|email|absen\.kirim|sistem|profil|dok\.(terbit|template)|studio)/,
  mulai() { this.n++; clearTimeout(this.t); this.t = setTimeout(() => { let e = $('#smp'); if (!e) { e = document.createElement('div'); e.id = 'smp'; e.setAttribute('role', 'status'); document.body.append(e); } e.innerHTML = '<span class="putar"></span>Menyimpan...'; e.hidden = !this.n; }, 350); },
  selesai() { if (--this.n <= 0) { this.n = 0; clearTimeout(this.t); const e = $('#smp'); if (e) e.hidden = true; } }
};
addEventListener('beforeunload', e => { if (Tulis.n && !LIHAT) { e.preventDefault(); e.returnValue = ''; } });
/* o.kira = perkiraan hasil yang langsung ditampilkan. Balasan server menggantinya; jika ditolak, tampilan dan isian dikembalikan. */
async function T(a, p, o = {}) {
  const jd = !o.diam && !Tulis.tunggu.test(a) && UI.tumpukan.find(x => x.sibuk); if (jd) jd.sembunyi(); if (!o.diam) Tulis.mulai(); let batal, tahan = 0; const lepas = () => { if (tahan) { tahan = 0; Data.tahan--; } };
  if (o.kira) { const lama = { ...Data.c }, lb = Sesi.b; o.kira(); if (Sesi.b !== lb) Data.taruh('boot', {}, Sesi.b); const baru = [...new Set(Object.keys(Data.c).concat(Object.keys(lama)))].filter(k => Data.c[k] !== lama[k]); Data.epoch++; tahan = 1; Data.tahan++; batal = () => { baru.forEach(k => { if (lama[k]) Data.c[k] = { ...lama[k], basi: true }; else delete Data.c[k]; }); Sesi.b = lb; Router.ulang(); }; Router.ulang(); }
  const op = { ...o, rid: o.rid || Date.now().toString(36) + (++_rid) + Math.random().toString(36).slice(2, 7) }; Tulis.kirim++;
  const r = await Tulis.urut(a, () => API.panggil(a, p, op)).finally(() => { Tulis.kirim--; }).catch(e => { lepas(); if (batal) batal(); throw e; }).finally(() => { lepas(); if (!o.diam) Tulis.selesai(); }); if (jd) jd.beres = true;
  const hy = HANYA[a.split('.')[0]]; Data.epoch++; Object.keys(Data.c).forEach(k => { if (hy && !hy.test(k)) return; if ((!/^(foto|unduh)/.test(k) || a.startsWith('profil')) && (!k.startsWith('boot') || /^(staf|master|otorisasi|role|project|jadwal|studio|sistem|teks|pref|profil|auth|migrasi|libur|undang)/.test(a))) Data.c[k].basi = true; }); if (r.vd0 && API.vd && r.vd0 !== API.vd) setTimeout(() => Router.diam(), 60); API.vd = r.vd || API.vd;   // ada perubahan dari orang lain sebelum penyimpanan ini: segarkan layar
  /* Masih ada penyimpanan lain yang berjalan: balasan ini belum memuatnya, jadi layar dibiarkan dan data diambil ulang setelah semuanya selesai. */
  if (Tulis.kirim) { Tulis.tunda = true; return r.data; }
  (r.sesudah || []).forEach((x, i) => { if (x.ok) Data.taruh(o.sesudah[i][0], o.sesudah[i][1], x.data, r.t); });
  const b = (r.sesudah || []).findIndex((x, i) => x.ok && o.sesudah[i][0] === 'boot'); if (b >= 0) Sesi.pasang(r.sesudah[b].data);
  if (Tulis.tunda) { Tulis.tunda = false; setTimeout(() => { Data.basikan(); if (Sesi.b) Data.jaring('boot', {}, 'boot|{}', true); Router.diam(); }, 50); }
  return r.data;
}
/* Balasan aksi task memuat task terbaru: tempel langsung ke daftar dan detail tanpa panggilan tambahan. */
function tempelTask(d) {
  if (!d || !d.task) return d; const l = Data.lihat('task.list');
  if (l) { const r = { ...d.task }; delete r.deskripsi; delete r.instruksi; delete r.kpi; const i = l.findIndex(t => t.id === r.id), n = l.slice(); if (i >= 0) n[i] = r; else n.push(r); Data.taruh('task.list', {}, n); }
  Data.taruh('task.detail', { id: d.task.id }, d); return d;
}
/* Tampilkan hasil seketika, simpan di latar. Jika server menolak, tampilan dikembalikan dan alasannya ditunjukkan. */
function segera(ubah, kirim, pesan) {
  const lama = { ...Data.c }; ubah(); const baru = Object.keys(Data.c).filter(k => Data.c[k] !== lama[k]); Data.epoch++; Data.tahan++; if (pesan) UI.toast(pesan); Router.ulang();
  return kirim().then(r => { Data.tahan--; Router.ulang(); return r; }, e => { Data.tahan--; baru.forEach(k => { if (lama[k]) Data.c[k] = lama[k]; else delete Data.c[k]; }); while ($('#tos').lastChild) $('#tos').lastChild.remove(); UI.galat(e); Router.ulang(); });
}
/* Perkiraan isi daftar setelah menyimpan: ubah baris yang ada atau tambahkan baris sementara sampai balasan server datang. */
const kiraBaris = (l, id, o, hapus) => hapus ? l.filter(x => x.id !== id) : id ? l.map(x => x.id === id ? { ...x, ...o } : x) : [...l, { ...o, id: 'TMP' + Date.now() }];
const kiraData = (k, id, o, hapus) => () => { const l = Data.lihat(k); if (l) Data.taruh(k, {}, kiraBaris(l, id, o, hapus)); };
const kiraOrg = (k, id, o, hapus) => () => { Sesi.b = { ...Sesi.b, [k]: kiraBaris(Sesi.b[k] || [], id, o, hapus) }; };
const yt = v => v ? 'Y' : '';
/* Sama seperti segera(), untuk data awal (organisasi dan project). */
function segeraOrg(ubah, kirim, pesan) { const lama = Sesi.b; return segera(() => { Sesi.b = ubah({ ...lama }); Data.taruh('boot', {}, Sesi.b); }, () => kirim().catch(e => { Sesi.b = lama; throw e; }), pesan); }
/* Ubah satu task di daftar dan rinciannya tanpa menunggu server. */
function ubahTask(id, p, aksi) {
  const l = Data.lihat('task.list'), k = { id }, d = Data.lihat('task.detail', k); if (l) Data.taruh('task.list', {}, l.map(t => t.id === id ? { ...t, ...p } : t));
  if (d) Data.taruh('task.detail', k, { ...d, task: { ...d.task, ...p }, riwayat: aksi ? [...d.riwayat, { aksi, oleh: Sesi.id, waktu: wkt(kini()), status_baru: p.status || d.task.status }] : d.riwayat });
}
const TT = (a, p, o) => T(a, p, o).then(tempelTask);

/* ---------- Komponen dasar ---------- */
const UI = {
  toast(p, j, link) { const e = document.createElement('div'); e.className = 'to ' + (j || 'ok'); e.setAttribute('role', 'status'); e.innerHTML = h`${ik(j === 'bh' ? 'circle-alert' : j === 'wr' ? 'triangle-alert' : j === 'nf' ? 'bell' : 'circle-check')}<div class="min0">${p}${link && h`<br><a href="${link}">Buka</a>`}</div>`; $('#tos').append(e); while ($('#tos').children.length > 4) $('#tos').firstChild.remove(); setTimeout(() => e.remove(), j === 'bh' ? 7000 : 4000); },
  galat(e) { console.warn(e); UI.toast(e.message || 'Terjadi kesalahan.', 'bh'); if (e.kode === 'KONFLIK') { Data.basikan(); Router.diam(); } },
  tumpukan: [],
  modal(o) {
    const w = document.createElement('div'), lama = document.activeElement; w.className = 'tir' + (o.laci ? ' laci' : '');
    w.innerHTML = h`<form class="md ${o.lebar ? 'lebar' : ''}" data-f="${o.kirim ? 'kirim' : ''}" role="dialog" aria-modal="true" aria-label="${o.judul}" novalidate><header>${o.ikon && h`<span class="bul ${o.warna}">${ik(o.ikon)}</span>`}<div class="min0"><h2>${o.judul}</h2>${o.sub && h`<div class="redup kecil">${o.sub}</div>`}</div><button type="button" class="ikon" data-k="tutup" aria-label="Tutup">${ik('x')}</button></header><div class="badan">${typeof o.isi === 'function' ? o.isi() : o.isi}</div>${o.kaki !== false && h`<footer>${o.kaki || h`<button type="button" class="b" data-k="tutup">${o.kirim ? 'Batal' : 'Tutup'}</button>${o.kirim && h`<button class="b ${o.jenis || 'u'}" type="submit">${o.tombol || 'Simpan'}</button>`}`}</footer>`}</form>`;
    const m = { el: w, o, aksi: { tutup: () => m.tutup(), ...(o.aksi || {}) }, form: { kirim: o.kirim }, ubah: o.ubah || {}, ketik: o.ketik || {}, gambar() { const b = $('.badan', w), s = b.scrollTop; ingatIsian(b, () => { b.innerHTML = o.isi(); }); b.scrollTop = s; }, sembunyi() { w.style.display = 'none'; UI.tumpukan = UI.tumpukan.filter(x => x !== m); if (!UI.tumpukan.length) document.body.style.overflow = ''; }, muncul() { if (!w.isConnected || w.style.display !== 'none') return; if (m.beres) return m.tutup(); w.style.display = ''; document.body.style.overflow = 'hidden'; UI.tumpukan.push(m); }, tutup() { w.remove(); UI.tumpukan = UI.tumpukan.filter(x => x !== m); if (!UI.tumpukan.length) document.body.style.overflow = ''; if (o.usai) o.usai(); if (lama && lama.isConnected) lama.focus({ preventScroll: true }); } };
    document.body.append(w); document.body.style.overflow = 'hidden'; UI.tumpukan.push(m); let turun; w.addEventListener('pointerdown', e => { turun = e.target === w; }); w.addEventListener('click', e => { if (e.target === w && turun && !o.kirim) m.tutup(); });
    const f = $('.badan input:not([type=hidden]):not(:disabled),.badan textarea,.badan select', w); if (f && innerWidth > 860) f.focus(); else $('.md', w).focus(); if (o.pasang) o.pasang(m); return m;
  },
  tanya(judul, isi, o = {}) { return new Promise(ok => { let j = false; UI.modal({ judul, ikon: o.ikon || 'circle-help', warna: o.bahaya ? 'bh' : 'wr', isi: h`<p>${isi}</p>`, tombol: o.ya || 'Ya, lanjutkan', jenis: o.bahaya ? 'bh' : 'u', kirim: (d, m) => { j = true; m.tutup(); }, usai: () => ok(j) }); }); },
  kosong: (ikon, t, aksi) => h`<div class="ks"><span class="bul">${ik(ikon)}</span><p>${t}</p>${aksi}</div>`,
  kerangka: () => h`<div class="tumpuk" aria-busy="true" aria-label="Memuat"><div class="sk" style="height:38px;width:240px"></div><div class="sts">${[1, 2, 3, 4].map(() => h`<div class="sk" style="height:86px"></div>`)}</div><div class="sk" style="height:300px"></div></div>`
};
/* Jalankan aksi dari tombol: tombol dikunci, galat ditampilkan di kolom terkait atau sebagai toast. */
async function kerja(btn, fn) {
  if (btn && btn.disabled) return; let l, w; if (btn) { w = btn.offsetWidth; l = btn.innerHTML; btn.disabled = true; btn.style.minWidth = w + 'px'; btn.innerHTML = '<span class="putar"></span>'; }
  try { return await fn(); } catch (e) {
    const f = btn && btn.closest('form'), i = f && e.kolom && f.querySelector('[name="' + CSS.escape(e.kolom) + '"]');
    if (i) { salahkan(i, e.message); i.focus(); } else UI.galat(e);
  } finally { if (btn && btn.isConnected) { btn.disabled = false; btn.style.minWidth = ''; btn.innerHTML = l; } }
}
function salahkan(i, t) { const f = i.closest('.f'); if (!f) return UI.toast(t, 'bh'); f.classList.add('sl'); let e = f.querySelector('em'); if (!e) { e = document.createElement('em'); f.append(e); } e.textContent = t; }
/* Baca isian form. name="x[]" menjadi array; kotak centang menjadi true/false. */
function isian(f) {
  const o = {}; $$('[name]', f).forEach(i => { if (i.disabled || i.tagName === 'BUTTON') return; const n = i.name; if (n.endsWith('[]')) { const k = n.slice(0, -2); o[k] = o[k] || []; if (i.type !== 'checkbox' || i.checked) o[k].push(i.value); } else if (i.type === 'checkbox') o[n] = i.checked; else if (i.type === 'radio') { if (i.checked) o[n] = i.value; } else if (i.type !== 'file') o[n] = i.value.trim(); }); return o;
}
function ingatIsian(el, fn) {
  const v = {}, a = document.activeElement, aid = el.contains(a) && a.id, ps = aid && /text|search|area/.test(a.type) ? [a.selectionStart, a.selectionEnd] : null;
  $$('input[id],textarea[id],select[id]', el).forEach(i => { if (i.type === 'checkbox' || i.type === 'file' || i.dataset.lepas) return; const d = i.tagName === 'SELECT' ? ([...i.options].find(o => o.defaultSelected) || i.options[0] || {}).value : i.defaultValue; if (i.value !== d) v[i.id] = i.value; }); fn();
  Object.keys(v).forEach(k => { const i = document.getElementById(k); if (i && (i.tagName !== 'SELECT' || [...i.options].some(o => o.value === v[k]))) i.value = v[k]; }); if (aid) { const i = document.getElementById(aid); if (i) { i.focus({ preventScroll: true }); if (ps) try { i.setSelectionRange(...ps); } catch (e) { } } }
}
const F = (label, isi, ket, wajib) => h`<div class="f"><label>${label}${wajib && ' *'}</label>${isi}${ket && h`<small>${ket}</small>`}</div>`;
const opsi = (list, v, kosong) => h`${kosong !== undefined && h`<option value="">${kosong}</option>`}${list.map(x => { const [a, b] = Array.isArray(x) ? x : typeof x === 'object' ? [x.id, x.nama] : [x, x]; return h`<option value="${a}" ${String(a) === String(v == null ? '' : v) ? new Hx('selected') : ''}>${b}</option>`; })}`;
const cekd = v => v ? new Hx('checked') : '', matid = v => v ? new Hx('disabled') : '';

/* ---------- Router ---------- */
const Hal = {};
const Router = {
  seq: 0, kini: null,
  urai() { const [a, b] = (location.hash.slice(2) || 'dashboard').split('?'), p = a.split('/'); return { id: p[0], arg: decodeURIComponent(p[1] || ''), q: Object.fromEntries(new URLSearchParams(b || '')) }; },
  async tampil() {
    const u = this.urai(), hl = Sesi.buka(u.id) ? Hal[u.id] : null; if (!hl) { location.replace('#/dashboard'); return; }
    if (this.kini && this.kini.hal.lepas) this.kini.hal.lepas(this.kini); while (UI.tumpukan.length) UI.tumpukan[0].tutup();
    const s = ++this.seq, ctx = this.kini = { id: u.id, arg: u.arg, q: u.q, hal: hl, s: hl.st = hl.st || {}, seq: s }; if (hl.masuk) hl.masuk(ctx); Shell.tandai(u.id); document.title = hl.judul + ' - ' + (Sesi.b ? Sesi.b.studio.nama : 'SISOG'); scrollTo(0, 0);
    const perlu = hl.muat ? hl.muat(ctx) : [], ada = perlu.every(([a, p]) => Data.lihat(a, p) !== undefined); ctx.perlu = perlu;
    if (ada) { this.gambar(ctx, true); perlu.forEach(([a, p]) => Q(a, p)); this.tetangga(ctx); return; }
    const t = setTimeout(() => { if (s === this.seq) $('#isi')._isi = '', $('#isi').innerHTML = bingkaiAtur(u.id, (hl.awal && hl.awal(ctx)) || UI.kerangka()); }, 60);
    try { await Promise.all(perlu.map(([a, p]) => Q(a, p))); if (s === this.seq) { this.gambar(ctx, true); this.tetangga(ctx); } } catch (e) { if (s === this.seq) $('#isi')._isi = '', $('#isi').innerHTML = bingkaiAtur(u.id, h`<div class="k">${UI.kosong('cloud-off', e.message, h`<button class="b u" data-g="ulang">Coba lagi</button>`)}</div>`); } finally { clearTimeout(t); }
  },
  /* Periode dan percakapan yang paling mungkin dibuka berikutnya diambil lebih dulu, setelah halaman tampil. */
  tetangga(c) { if (c.hal.tetangga && !LIHAT) setTimeout(() => { if (this.kini === c && API.token) try { Data.siapkan(c.hal.tetangga(c)); } catch (e) { } }, 900); },
  gambar(ctx, baru, latar) {
    const el = $('#isi'), d = (ctx.perlu || []).map(([a, p]) => Data.lihat(a, p)); if (d.some(x => x === undefined)) return;
    el.inert = ctx.id === 'tugas' && !!(d[1] && d[1].sementara);   /* task baru masih dikirim: boleh dilihat, belum boleh diubah */
    const isi = String(bingkaiAtur(ctx.id, ctx.hal.isi(ctx, ...d)));
    /* Penyegaran di latar yang isinya sama tidak menyentuh layar, jadi HP tidak bekerja sia-sia dan tampilan tidak berkedip. */
    if (latar && el._isi === isi && (!ctx.hal.pasang || ctx.hal.aman)) { if (ctx.hal.pasang) ctx.hal.pasang(ctx, ...d); Shell.angka(); return; }
    const f = () => { el.innerHTML = isi; el._isi = isi; }; if (baru) { f(); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } else ingatIsian(el, f); if (ctx.hal.pasang) ctx.hal.pasang(ctx, ...d); Shell.angka();
  },
  /* Gambar ulang halaman aktif tanpa kedip. Halaman formulir (beku) tidak disentuh. */
  ulang() { const c = this.kini; if (c && !c.hal.beku) { c.perlu = c.hal.muat ? c.hal.muat(c) : []; if (c.perlu.every(([a, p]) => Data.lihat(a, p) !== undefined)) { this.gambar(c); c.perlu.forEach(([a, p]) => { const e = Data.c[Data.k(a, p)]; if (e.basi) Q(a, p); }); } else this.tampil(); } },
  diam: ketuk(() => { const c = Router.kini; if (!c || !Sesi.b) return; Shell.angka(); if (!c.hal.beku) { c.perlu.forEach(([a, p]) => { const e = Data.c[Data.k(a, p)]; if (e && e.basi) Q(a, p); }); Router.gambar(c, false, true); } }, 60)
};
const pergi = x => { if (location.hash === x) Router.tampil(); else location.hash = x; };

/* ---------- Peristiwa terpusat ---------- */
const Umum = {};
function cariAksi(jenis, nama) { const m = UI.tumpukan[UI.tumpukan.length - 1]; if (m && m[jenis] && m[jenis][nama]) return [m[jenis][nama], m]; const c = Router.kini; if (c && c.hal[jenis] && c.hal[jenis][nama]) return [c.hal[jenis][nama], c]; return Umum[nama] ? [Umum[nama], c] : [null]; }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-k],[data-g]'); if (!t || t.disabled) return; if (e.target.closest('[data-henti]') && !e.target.closest('[data-henti]').contains(t)) return;
  const [f, c] = t.dataset.g ? [Umum[t.dataset.g], Router.kini] : cariAksi('aksi', t.dataset.k); if (f) { if (t.tagName !== 'INPUT') e.preventDefault(); if (/^TMP/.test(t.dataset.v || '')) return UI.toast('Data ini masih disimpan. Coba lagi sebentar.', 'nf'); f(t, c, e); }
});
document.addEventListener('change', e => { const t = e.target.closest('[data-c]'); if (t) { const [f, c] = cariAksi('ubah', t.dataset.c); if (f) f(t, c, e); } });
document.addEventListener('input', e => { const f = e.target.closest('.f.sl'); if (f) { f.classList.remove('sl'); const m = f.querySelector('em'); if (m) m.remove(); } const t = e.target.closest('[data-i]'); if (t) { const [g, c] = cariAksi('ketik', t.dataset.i); if (g) g(t, c, e); } });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target, m = UI.tumpukan.find(x => x.el.contains(f)), g = m ? m.form[f.dataset.f] : (Router.kini && Router.kini.hal.form && Router.kini.hal.form[f.dataset.f]) || Umum['f_' + f.dataset.f]; if (g) kerja(e.submitter || f.querySelector('[type=submit]'), async () => { if (!m) return g(isian(f), Router.kini, f, e.submitter); m.sibuk = true; try { return await g(isian(f), m, f, e.submitter); } finally { m.sibuk = false; m.muncul(); } }); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.tumpukan.length) UI.tumpukan[UI.tumpukan.length - 1].tutup(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-k],div[data-k]')) { e.preventDefault(); e.target.click(); } if (e.key === 'Tab' && UI.tumpukan.length) { const a = $$('a[href],button:not(:disabled),input:not(:disabled),select,textarea', UI.tumpukan[UI.tumpukan.length - 1].el).filter(x => x.offsetParent); if (a.length) { if (e.shiftKey && document.activeElement === a[0]) { e.preventDefault(); a[a.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === a[a.length - 1]) { e.preventDefault(); a[0].focus(); } } } });
/* Ambil data lebih dulu ketika kursor atau jari mendekati menu dan task. */
['pointerover', 'touchstart', 'focusin'].forEach(n => document.addEventListener(n, e => { const a = e.target.closest && e.target.closest('a[href^="#/"],tr[data-id]'); if (!a || !Sesi.b) return; const [p, q] = a.dataset.id ? ['tugas/' + a.dataset.id] : a.getAttribute('href').slice(2).split('?'), [id, arg] = p.split('/'), hl = Hal[id]; if (hl && hl.muat && (!hl.boleh || hl.boleh())) try { Data.siapkan(hl.muat({ id, arg: arg || '', q: Object.fromEntries(new URLSearchParams(q || '')), s: hl.st || {} })); } catch (x) { } }, { passive: true }));
document.addEventListener('pointermove', e => { const t = e.target.closest && e.target.closest('[data-tip]'); let p = $('#tip'); if (!t) { if (p) p.remove(); return; } if (!p) { p = document.createElement('div'); p.id = 'tip'; document.body.append(p); } p.textContent = t.dataset.tip; const z = Ukuran.z; p.style.left = Math.min(e.clientX / z + 14, innerWidth / z - p.offsetWidth - 8) + 'px'; p.style.top = Math.max(8, e.clientY / z - p.offsetHeight - 12) + 'px'; }, { passive: true });
/* Keterangan grafik hilang saat halaman digulir, diklik, berpindah, atau kursor keluar layar. */
const tipHapus = () => { const p = $('#tip'); if (p) p.remove(); }; document.addEventListener('scroll', tipHapus, { passive: true, capture: true }); document.addEventListener('pointerdown', tipHapus, { passive: true }); document.documentElement.addEventListener('pointerleave', tipHapus); addEventListener('hashchange', tipHapus); addEventListener('blur', tipHapus);
Umum.ulang = () => Router.tampil();
/* Garis fokus hanya untuk pengguna keyboard, tidak muncul saat mengklik dengan mouse. */
document.addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.dataset.papan = '1'; }); document.addEventListener('pointerdown', () => { delete document.documentElement.dataset.papan; }, { passive: true, capture: true });
/* Ukuran tampilan. Otomatis: laptop dan monitor selalu memuat tata letak selebar 1707 piksel, sehingga proporsinya sama di semua layar. */
const Ukuran = {
  z: 1, v: 'otomatis', awal() { this.pasang(Simpan.ambil('ukuran') || 'otomatis'); },
  /* coba = hanya pratinjau, belum disimpan. */
  pasang(v, coba) { this.v = v || 'otomatis'; if (!coba) try { localStorage.setItem('sisog_ukuran', JSON.stringify(this.v)); } catch (e) { } const n = parseFloat(this.v), z = innerWidth <= 860 ? 1 : n ? n / 100 : Math.min(1.25, Math.max(.9, innerWidth / 1707)), r = document.documentElement; this.z = Math.round(z * 1000) / 1000; r.style.zoom = this.z === 1 ? '' : this.z; r.style.setProperty('--z', this.z); }
};
addEventListener('resize', () => Ukuran.pasang(Ukuran.v, true));
