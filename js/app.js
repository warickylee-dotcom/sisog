/* app.js - Sesi, kerangka (menu, bar atas, notifikasi), detak pembaruan, dan titik mulai. */
'use strict';
const Sesi = {
  b: null, id: '', awal: null,
  sa() { return this.b.me.peran === 'SUPERADMIN'; }, mgr() { return this.b.me.mgr; }, izin(k) { return this.sa() || this.b.me.izinRole.includes(k) || this.b.me.izin.some(x => x.izin === k); },
  /* Menu terbuka jika fiturnya diizinkan dan menunya tidak ditutup untuk role atau akun ini. */
  tutup(id) { return !this.sa() && (this.b.me.menu_tutup || []).includes(id); }, buka(id) { return !!Hal[id] && (!Hal[id].boleh || !!Hal[id].boleh()) && !this.tutup(id); },
  /* Data awal yang baru datang dari server dipasang di sini, satu pintu untuk semua halaman. */
  segar(n) { const l = this.b, f = b => JSON.stringify([b.studio, b.me.role, b.me.izinRole, b.me.absen, b.me.kpi, b.me.izin, b.me.nama, b.me.menu_tutup]); this.pasang(n); const k = Router.kini; if (!k || !$('.sisi')) return; if (f(l) !== f(this.b)) { if (k.hal.beku) { if (k.id !== 'studio') { Shell.gambar(); Shell.tema(); Shell.tandai(k.id); } } else { Shell.gambar(); Shell.tema(); Shell.tandai(k.id); Router.tampil(); } Ikon.pasang(this.b.studio); } else if (k.id === 'buat' && JSON.stringify(l.project) !== JSON.stringify(this.b.project)) Hal.buat.g(); else Router.diam(); },
  /* Data sesi dari versi 1.0.0 belum memuat role. Lengkapi agar aplikasi tetap terbuka sampai backend diperbarui. */
  lengkapi(b) { if (!b.project) b = { ...b, project: [], lama: true }; if (b.me.izinRole) return b; const s = ['lihat_task', 'task_buat', 'disposisi', 'rutin', 'ganti_supervisor', 'absen_rekap', 'agenda', 'pengumuman', 'kontak', 'dokumen', 'laporan'], p = b.me.peran; return { ...b, lama: true, me: { ...b.me, mgr: p !== 'STAF', role: p, izinRole: p === 'SEKRETARIS' ? s : [], absen: true, kpi: true }, staf: b.staf.map(x => ({ ...x, role: x.peran })), role: Object.entries(PERAN).map(([id, nama]) => ({ id, nama, ket: '', izin: [], bawaan: true })), izinGrup: {}, izinCakup: { lihat_task: 1, periksa: 1, setujui: 1, rekap: 1 } }; },
  token(t) { API.token = t; Simpan.taruh('token', { t, id: this.id }); },
  pasang(b) { b = this.lengkapi(b); this.b = b; this.id = b.me.id; Data.taruh('boot', {}, b); Simpan.taruh('boot', b); try { localStorage.setItem('sisog_tampil', JSON.stringify({ nama: b.studio.nama, panjang: b.studio.panjang, tagline: b.studio.tagline, logo: b.studio.logo, ikon: b.studio.ikon, login: b.studio.login, tema: b.studio.tema })); } catch (e) { } },
  /* Login dan seluruh data awal datang dalam satu panggilan. */
  async masuk(d) {
    API.token = ''; const s = [['boot', {}], ['task.list', {}], ['notif.list', {}], ['pengumuman.list', {}], ['absen.saya', {}], ['chat.ruang', {}]], r = await API.panggil('auth.masuk', { username: d.username, password: d.password }, { sesudah: s });
    Data.c = {}; Data.epoch++; this.id = r.data.id; this.token(r.data.token); API.vd = r.vd; if (!r.sesudah[0].ok) throw new Galat(r.sesudah[0].error); r.sesudah.forEach((x, i) => { if (x.ok) Data.taruh(s[i][0], s[i][1], x.data); }); this.pasang(r.sesudah[0].data);
    if (this.b.me.wajib_ganti) { this.awal = d.password; awalAkun(); } else if (!this.b.me.setuju_absen && this.b.me.absen) awalAkun(); else Shell.mulai();
  },
  async muat() { const s = [['boot', {}], ['task.list', {}], ['notif.list', {}], ['pengumuman.list', {}], ['absen.saya', {}], ['chat.ruang', {}]], d = await Promise.all(s.map(x => Data.jaring(x[0], x[1], Data.k(x[0], x[1]), false))); this.pasang(d[0]); },
  async pref(p) { this.b.me.pref = p; Simpan.taruh('boot', this.b); Shell.tema(); await T('pref.simpan', { data: p }, { sesudah: [['boot', {}]] }); },
  akhir(p) { if (!API.token) return; API.token = ''; this.b = null; Simpan.hapus(); Data.c = {}; Data.epoch++; clearTimeout(Detak.t); while (UI.tumpukan.length) UI.tumpukan[0].tutup(); history.replaceState(null, '', '#/masuk'); Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); Akun.gambar(); if (p) Akun.pesan(p, 'wr'); }
};
const MENU = [
  ['Pekerjaan', [['dashboard', 'Dashboard', 'layout-dashboard'], ['task', () => Sesi.mgr() ? 'Semua Task' : 'Task Saya', 'square-check'], ['disposisi', 'Disposisi', 'send'], ['pemeriksaan', 'Pemeriksaan', 'eye'], ['persetujuan', 'Persetujuan', 'badge-check'], ['rutin', 'Task Rutin', 'repeat'], ['kalender', () => Sesi.mgr() ? 'Kalender Tim' : 'Kalender', 'calendar']]],
  ['Tim', [['absensi', 'Absensi', 'map-pin'], ['chat', 'Chat', 'message-circle'], ['pengumuman', 'Pengumuman', 'megaphone'], ['skor', 'Skor Saya', 'award'], ['laporan', 'Laporan & KPI', 'chart-column'], ['dokumen', 'Dokumen', 'file-text'], ['kontak', 'Kontak & Blast', 'contact']]],
  ['Administrasi', [['organisasi', 'Organisasi', 'users']]],
  ['Akun', [['pengaturan', 'Pengaturan', 'settings'], ['panduan', 'Panduan', 'book-open']]]
];
const Shell = {
  tema() { const s = Sesi.b.studio.tema, p = (Sesi.b.me.pref || {}).tema || {}; terapTema({ ...s, ...p }); },
  menu() { const u = Sesi.b.studio.menu || {}, x = Sesi.b.studio.urutan || []; return MENU.map(([g, l]) => [g, l.filter(m => Sesi.buka(m[0])).map(m => ({ id: m[0], nama: (u[m[0]] || {}).nama || (typeof m[1] === 'function' ? m[1]() : m[1]), ikon: m[2] })).sort((a, b) => { const i = x.indexOf(a.id), j = x.indexOf(b.id); return i < 0 || j < 0 ? 0 : i - j; })]).filter(g => g[1].length); },
  tautan(m) { return h`<a href="#/${m.id}" data-m="${m.id}" title="${m.nama}">${ik(m.ikon)}<span class="pot">${m.nama}</span><span class="hit" data-n="${m.id}" hidden></span></a>`; },
  mulai() { this.lipat(); this.gambar(); this.tema(); Ikon.pasang(Sesi.b.studio); if (Sesi.b.lama) setTimeout(() => UI.toast('Backend masih versi lama. Perbarui kode Apps Script agar fitur baru aktif.', 'wr'), 1500); if (/^#\/(masuk|lupa)?$|^$/.test(location.hash)) history.replaceState(null, '', '#/dashboard'); Router.tampil(); Detak.mulai(); setTimeout(() => { Data.siapkan([['foto.semua', {}]]); const d = []; this.menu().flatMap(g => g[1]).concat(aturBoleh().map(x => ({ id: x[0] }))).forEach(m => { const hl = Hal[m.id]; if (hl.muat && !hl.lambat) try { d.push(...hl.muat({ id: m.id, arg: '', q: {}, s: hl.st = hl.st || {} })); } catch (e) { } }); Data.siapkan(d); }, 350); setTimeout(() => this.rincian(), 1600); if (Sesi.sa()) setTimeout(() => Sesi.b && Ikon.lengkapi(), 7000); if (Sesi.izin('sistem') && !LIHAT) setTimeout(() => Sesi.b && API.token && Data.siapkan([['sistem.info', {}], ['email.list', {}]]), 5000);
    if (Sesi.izin('sistem') && !LIHAT && !window.SISOG_DEMO && location.protocol === 'https:' && !Simpan.ambil('url')) { Simpan.taruh('url', 1); API.panggil('sistem.info', {}, { diam: true }).then(r => { if (!r.data.setelan.app_url) T('sistem.simpan', { setelan: { app_url: location.origin + location.pathname } }, { diam: true }); }).catch(() => { }); } },
  /* Rincian task yang paling mungkin dibuka diambil lebih dulu dalam satu panggilan. */
  rincian() { if (!Sesi.b || !API.token) return; const me = Sesi.id, l = (Data.lihat('task.list') || []).filter(t => !TUTUP.includes(t.status)).sort((a, b) => ikut(b, me) - ikut(a, me) || CEK.includes(b.status) - CEK.includes(a.status) || urutDL(a, b)).slice(0, 9); Data.siapkan(l.map(t => ['task.detail', { id: t.id }])); },
  /* Menu kiri kecil atau besar, diingat di perangkat ini. */
  lipat(v) { try { if (v !== undefined) localStorage.setItem('sisog_sisi', v ? '1' : ''); v = localStorage.getItem('sisog_sisi') === '1'; } catch (e) { } document.documentElement.toggleAttribute('data-lipat', !!v); const t = $('.lipat'); if (t) { t.innerHTML = ik(v ? 'chevrons-right' : 'chevrons-left', 's'); t.setAttribute('aria-label', v ? 'Besarkan menu' : 'Kecilkan menu'); t.title = v ? 'Besarkan menu' : 'Kecilkan menu'; } },
  gambar() {
    const b = Sesi.b, s = b.studio, bw = [['dashboard', 'Dashboard', 'layout-dashboard'], ['task', 'Task', 'square-check'], b.me.absen ? ['absensi', 'Absen', 'camera'] : ['kalender', 'Kalender', 'calendar'], ['chat', 'Chat', 'message-circle']].filter(x => Sesi.buka(x[0]));
    $('#app').innerHTML = h`<aside class="sisi"><a href="#/dashboard">${merek(s, 'Shakta Group')}</a><nav class="menu" aria-label="Menu utama">${this.menu().map(([g, l]) => h`${Sesi.mgr() && h`<b>${g}</b>`}${l.map(this.tautan)}`)}</nav><div class="kakis"><button class="keluar" data-g="unduhApp" title="Unduh Aplikasi" style="color:var(--tautan)">${ik('smartphone')}<span>Unduh Aplikasi</span></button><button class="keluar" data-g="keluar" title="Keluar">${ik('log-out')}<span>Keluar</span></button></div><button class="lipat" data-g="lipat"></button></aside><div id="tj" class="tj" aria-label="Pengumuman berjalan"></div>
    <header class="atas"><a class="hanya-hp" href="#/dashboard">${merek({ ...s, nama: s.nama }, ' ')}</a><div class="cari">${ik('search')}<input type="search" id="cariU" data-i="cariUmum" placeholder="${Sesi.mgr() ? 'Cari task, staff, perusahaan...' : 'Cari task atau agenda saya...'}" aria-label="Cari" autocomplete="off"><div class="hasil" id="hsl" hidden></div></div><span class="jam" id="jam"></span><button class="ikon hanya-hp" data-g="cariHp" aria-label="Cari">${ik('search')}</button><div style="position:relative"><button class="ikon" data-g="notif" aria-label="Notifikasi" aria-expanded="false">${ik('bell')}<span class="hit" data-n="notif" hidden></span></button><div id="pn"></div></div><a class="saya" href="#/pengaturan">${av(b.me.id)}<span>${b.me.nama}<small>${jbt(b.me.id)}</small></span></a></header>
    <main id="isi" tabindex="-1"></main><nav class="bawah" aria-label="Menu bawah">${bw.map(x => h`<a href="#/${x[0]}" data-m="${x[0]}" class="${x[0] === 'absensi' ? 'ab' : ''}">${x[0] === 'absensi' ? h`<i>${ik(x[2], 'l')}</i>` : ik(x[2])}${x[1]}<span class="hit" data-n="${x[0]}" hidden></span></a>`)}<button data-g="lain">${ik('menu')}Lainnya<span class="hit" data-n="lain" hidden></span></button></nav>`; Jalan.kunci = null; this.lipat(); this.jam(); this.angka();
  },
  tandai(id) { const i = { tugas: 'task', buat: 'task' }[id] || (ATUR.some(x => x[0] === id) ? 'pengaturan' : id); $$('[data-m]').forEach(a => { a.classList.toggle('on', a.dataset.m === i); if (a.dataset.m === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); const o = $('.sisi .on'); if (o) o.scrollIntoView({ block: 'nearest' }); const p = $('#pn'); if (p) p.innerHTML = ''; },
  jam() { const e = $('#jam'); if (e) { const w = wkt(kini()), d = w.slice(0, 10); e.textContent = HR[dow(d)] + ', ' + tglP(d) + (tglP(d).split(' ').length < 3 ? ' ' + d.slice(0, 4) : '') + ' | ' + w.slice(11, 16) + ' WIB'; } },
  hitung() {
    const t = Data.lihat('task.list') || [], me = Sesi.id, n = Data.lihat('notif.list') || [], p = (Data.lihat('pengumuman.list') || {}).daftar || [], a = Data.lihat('pengajuan.list') || [], z = Data.lihat('izin.list') || [];
    return { task: Sesi.mgr() ? 0 : t.filter(x => (ikut(x, me) && x.status === 'Didisposisi') || (x.supervisor_id === me && x.status === 'Diperiksa Supervisor')).length, disposisi: t.filter(x => x.status === 'Menunggu Disposisi').length, pemeriksaan: t.filter(x => x.status === 'Diperiksa Pimpinan' || (x.status === 'Diperiksa Supervisor' && x.supervisor_id === me)).length, persetujuan: a.filter(x => x.status === 'Menunggu').length + z.filter(x => x.status === 'Menunggu').length, chat: (Data.lihat('chat.ruang') || []).reduce((s, r) => s + r.belum, 0), pengumuman: p.filter(x => !x.sudah).length, notif: n.filter(x => !x.dibaca).length };
  },
  angka() { if (!Sesi.b || !$('.sisi')) return; Jalan.gambar(); const c = this.hitung(); c.lain = (Sesi.mgr() ? c.disposisi + c.pemeriksaan + c.persetujuan : 0) + c.pengumuman; $$('[data-n]').forEach(e => { const v = c[e.dataset.n] || 0; e.hidden = !v; e.textContent = v > 99 ? '99+' : v; }); }
};
/* ---------- Detak: mengetahui data baru tanpa membebani server ---------- */
const Detak = {
  t: 0, v: null, gerak: Date.now(),
  mulai() { clearTimeout(this.t); if (LIHAT) return; this.t = setTimeout(() => this.cek(), 6000); }, jadwal() { const c = Router.kini && Router.kini.id === 'chat'; this.t = setTimeout(() => this.cek(), c ? 5000 : Date.now() - this.gerak > 180000 ? 120000 : 30000); },
  async cek() {
    clearTimeout(this.t); if (!API.token) return; if (document.hidden) return;
    try {
      const v = (await API.panggil('denyut', {}, { diam: true })).data, l = this.v || {}; this.v = v; if (!API.token) return;
      if (Data.tahan) return this.jadwal(); if (v.org === undefined) v.org = v.data;
      /* Semua versi sama: data di layar terbukti terbaru, tidak perlu diambil ulang. */
      if (v.data === API.vd && l.data && ['org', 'absen', 'pref', 'foto', 'chat', 'notif'].every(k => v[k] === l[k])) { Object.keys(Data.c).forEach(k => { if (!Data.c[k].basi && !/^(sistem|email|antrean|kontak)/.test(k)) Data.c[k].t = Date.now(); }); return this.jadwal(); } if (l.foto && v.foto !== l.foto) { Data.basikan('foto'); Data.jaring('foto.semua', {}, 'foto.semua|{}', true); } if (l.absen && v.absen !== l.absen) { Data.basikan('absen'); Data.basikan('izin'); if (v.data === API.vd) Router.diam(); }
      if (v.data !== API.vd || (l.pref && v.pref !== l.pref)) { const org = !l.org || v.org !== l.org || v.pref !== l.pref; API.vd = v.data;['task', 'absen', 'pengumuman', 'pengajuan', 'izin', 'rutin', 'template', 'laporan', 'lokasi', 'dok', 'kontak', 'studio', 'unduh'].forEach(k => Data.basikan(k)); if (org) Data.jaring('boot', {}, 'boot|{}', true); Router.diam(); if (Data.lihat('task.list')) Data.jaring('task.list', {}, 'task.list|{}', true); }
      if (l.chat && v.chat !== l.chat) { Data.basikan('chat'); Data.jaring('chat.ruang', {}, 'chat.ruang|{}', true).then(() => { Shell.angka(); if (Router.kini && Router.kini.id === 'chat') Obrolan.baru(); }); }
      if (l.notif && v.notif !== l.notif) { const s = new Set((Data.lihat('notif.list') || []).map(x => x.id)); Data.jaring('notif.list', {}, 'notif.list|{}', true).then(n => { (n || []).filter(x => !s.has(x.id) && !x.dibaca).slice(0, 2).forEach(x => UI.toast(h`<b>${x.judul}</b><br>${x.isi.split('\n')[0].slice(0, 140)}`, 'nf', x.link)); Shell.angka(); }); }
    } catch (e) { } this.jadwal();
  }
};
['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, () => { Detak.gerak = Date.now(); }, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sesi.b && API.token) Detak.cek(); });
setInterval(() => Shell.jam(), 1000);
Umum.lipat = () => Shell.lipat(!document.documentElement.hasAttribute('data-lipat'));
Umum.keluar = () => LIHAT ? Sesi.akhir() : UI.tanya('Keluar dari aplikasi?', 'Anda perlu memasukkan password untuk masuk kembali.', { ya: 'Keluar', ikon: 'log-out' }).then(y => y && Sesi.akhir());
Umum.lain = () => UI.modal({ judul: 'Menu', laci: true, kaki: h`<button type="button" class="b" data-g="unduhApp">${ik('smartphone')}Unduh Aplikasi</button><button type="button" class="b bg" data-g="keluar">${ik('log-out')}Keluar</button>`, isi: h`<nav class="menu">${Shell.menu().map(([g, l]) => h`${Sesi.mgr() && h`<b>${g}</b>`}${l.map(Shell.tautan)}`)}</nav>`, pasang: () => { Shell.angka(); Shell.tandai(Router.kini.id); } });
Umum.notif = t => {
  const p = $('#pn'); if (p.innerHTML) { p.innerHTML = ''; t.setAttribute('aria-expanded', 'false'); return; } t.setAttribute('aria-expanded', 'true'); const l = Data.lihat('notif.list') || [], hr = hariIni(), br = x => h`<a class="brs" href="${x.link || '#/dashboard'}" data-g="bukaNotif" data-id="${x.id}" style="${x.dibaca ? 'background:none' : ''}"><span class="bul ${{ TASK_BARU: 'br', HASIL: 'ok', REMINDER: 'wr', PENGAJUAN: 'nf', IZIN: 'nf', PERIKSA: 'nf' }[x.jenis] || ''}" style="width:36px;height:36px">${ik({ TASK_BARU: 'send', HASIL: 'circle-check', REMINDER: 'clock', PENGAJUAN: 'badge-check', IZIN: 'calendar', PERIKSA: 'eye', PENGUMUMAN: 'megaphone' }[x.jenis] || 'bell', 's')}</span><div class="min0"><b>${x.judul}</b><div class="kecil redup praline potong3">${x.isi.replace(/\n{2,}/g, '\n')}</div><div class="kecil redup antara" style="margin-top:3px"><span>${lalu(x.waktu)}</span>${(x.isi || '').length > 90 && h`<button type="button" class="b t s" data-g="notifBuka" style="height:28px;padding:0 6px">Selengkapnya</button>`}</div></div></a>`, a = l.filter(x => x.waktu.slice(0, 10) === hr), b = l.filter(x => x.waktu.slice(0, 10) !== hr);
  p.innerHTML = h`<div class="pop"><div class="antara"><h3>Notifikasi</h3>${l.some(x => !x.dibaca) && h`<button class="b t s" data-g="bacaSemua">Tandai semua dibaca</button>`}</div>${l.length ? h`${a.length > 0 && h`<span class="kecil redup">Hari Ini</span>${a.map(br)}`}${b.length > 0 && h`<span class="kecil redup">Sebelumnya</span>${b.map(br)}`}` : UI.kosong('bell', 'Semua sudah dibaca')}</div>`;
};
function bacaNotif(id) { const l = Data.lihat('notif.list') || []; Data.taruh('notif.list', {}, l.map(x => !id || x.id === id ? { ...x, dibaca: 'Y' } : x)); Shell.angka(); API.panggil('notif.baca', id ? { id } : {}, { diam: true, rid: 'n' + Date.now() }).catch(() => { }); }
Umum.notifBuka = t => { const e = t.closest('.brs').querySelector('.praline'), b = e.classList.toggle('potong3'); t.textContent = b ? 'Selengkapnya' : 'Ringkas'; };
Umum.bacaSemua = () => { bacaNotif(); $('#pn').innerHTML = ''; }; Umum.bukaNotif = t => { bacaNotif(t.dataset.id); $('#pn').innerHTML = ''; pergi(t.getAttribute('href')); };
document.addEventListener('pointerdown', e => { if ($('#pn') && $('#pn').innerHTML && !e.target.closest('#pn') && !e.target.closest('[data-g=notif]')) $('#pn').innerHTML = ''; if ($('#hsl') && !e.target.closest('.cari')) $('#hsl').hidden = true; });
function hasilCari(q) { q = q.toLowerCase().trim(); if (!q) return ''; const ada = s => String(s || '').toLowerCase().includes(q), t = (Data.lihat('task.list') || []).filter(x => ada(x.judul) || (Sesi.mgr() && ada(pels(x).map(nm).join(' '))) || ada(ref('perusahaan', x.perusahaan_id))).slice(0, 8), a = ((Data.lihat('pengumuman.list') || {}).agenda || []).filter(x => ada(x.judul)).slice(0, 3), m = Shell.menu().flatMap(g => g[1]).concat(aturBoleh().map(x => ({ id: x[0], nama: x[1], ikon: x[2] }))).filter(x => ada(x.nama)).slice(0, 3); return h`${m.map(x => h`<a href="#/${x.id}" class="rata">${ik(x.ikon, 's')}${x.nama}</a>`)}${t.map(x => h`<a href="#/tugas/${x.id}"><b>${x.judul}</b><div class="kecil redup">${x.status} · ${ref('perusahaan', x.perusahaan_id)}${Sesi.mgr() && x.pelaksana_id && ' · ' + nmP(x)}</div></a>`)}${a.map(x => h`<a href="#/kalender"><b>${x.judul}</b><div class="kecil redup">Agenda ${tglJam(x.mulai)}</div></a>`)}${!t.length && !a.length && !m.length && h`<div class="redup" style="padding:12px">Tidak ditemukan.</div>`}`; }
Umum.cariUmum = t => { const e = t.id === 'cariH' ? $('#hslH') : $('#hsl'); e.innerHTML = hasilCari(t.value); e.hidden = !t.value.trim(); };
Umum.cariHp = () => UI.modal({ judul: 'Cari', kaki: false, isi: h`<input class="in" type="search" id="cariH" data-i="cariUmum" placeholder="Ketik judul task..." aria-label="Cari"><div id="hslH" class="hasil" style="position:static;box-shadow:none;border:0;padding:0" hidden></div>` });
addEventListener('hashchange', () => { if ($('#hsl')) { $('#hsl').hidden = true; $('#cariU').value = ''; } if (/^#\/verifikasi\//.test(location.hash) || !Sesi.b) { Akun.s = Akun.s || TAMPIL; Akun.gambar(); } else if (/^#\/(masuk|lupa)/.test(location.hash)) location.replace('#/dashboard'); else { if (!$('#isi')) Shell.gambar(); Router.tampil(); } });

/* ---------- Mode lihat di dalam Studio ---------- */
async function lihatMulai() {
  Sesi.akhir = () => UI.toast('Mode pratinjau. Akun Anda tidak keluar.', 'nf'); Ikon.pasang = () => { }; API.token = 'lihat'; const m = $('#dmuat'); if (m) m.remove();
  try { await Sesi.muat(); } catch (e) { $('#app').innerHTML = UI.kosong('cloud-off', e.message); return; } Shell.mulai();
  /* Dipanggil Studio setiap kali pengaturan di panel kiri berubah. */
  window.SISOG_TERAP = (k, abai) => { const p = { ...Sesi.b.me.pref }; if (abai) { delete p.tema; delete p.widget; } Sesi.b = { ...Sesi.b, studio: k, me: { ...Sesi.b.me, pref: p } }; Data.taruh('boot', {}, Sesi.b); Shell.gambar(); Shell.tema(); Shell.tandai(Router.kini.id); Router.gambar(Router.kini); };
}

/* Versi baru selesai diunduh. Muat ulang sendiri hanya jika tidak ada isian atau penyimpanan yang sedang berjalan. */
let _vb = 0;
function versiBaru() { if (_vb) return; const e = document.activeElement, sibuk = Tulis.n || Data.tahan || UI.tumpukan.length || (Router.kini && Router.kini.hal.beku) || (e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && e.value); if (sibuk) { setTimeout(versiBaru, 20000); return; } _vb = 1; location.reload(); }

/* ---------- Mulai ---------- */
(async function () {
  document.body.insertAdjacentHTML('beforeend', '<div id="muat"></div><div id="tos" aria-live="polite"></div>');
  Ukuran.awal(); if (LIHAT) return lihatMulai(); Ikon.awal(); if (window.SISOG_DEMO_SIAP) await window.SISOG_DEMO_SIAP;
  if (/^#\/verifikasi\//.test(location.hash)) { Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); return Akun.gambar(); }
  const t = Simpan.ambil('token'), b = Simpan.ambil('boot');
  if (t && b && !b.me.wajib_ganti) { API.token = t.t; Sesi.b = Sesi.lengkapi(b); delete Sesi.b.lama; Sesi.id = b.me.id; Data.pulih(); Data.c['boot|{}'] = { d: b, t: 0, basi: true }; Shell.mulai(); Data.jaring('boot', {}, 'boot|{}', true); }
  else { Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); Akun.gambar(); if (!window.SISOG_DEMO && window.SISOG_CONFIG.GAS_URL) fetch(window.SISOG_CONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(() => { }); Akun.tampilan(); }
  if ('serviceWorker' in navigator && !window.SISOG_DEMO && (location.protocol === 'https:' || location.hostname === 'localhost') && !LIHAT) { const lama = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('./sw.js').catch(() => { }); if (lama) navigator.serviceWorker.addEventListener('controllerchange', versiBaru); }
  addEventListener('beforeinstallprompt', () => { if (!Simpan.ambil('pasang')) setTimeout(() => { if (Sesi.b && Pasang.e) { Simpan.taruh('pasang', 1); UI.toast(h`Pasang ${Sesi.b.studio.nama} di layar utama agar lebih cepat dibuka. <button class="b s" data-g="pasang">Pasang</button>`, 'nf'); } }, 15000); }); Umum.pasang = () => { if (Pasang.e) Pasang.e.prompt(); Pasang.e = null; };
})();
