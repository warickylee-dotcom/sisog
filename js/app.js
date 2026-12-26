/* app.js - Sesi, kerangka (menu, bar atas, notifikasi), detak pembaruan, dan titik mulai. */
'use strict';
const Sesi = {
  b: null, id: '', awal: null,
  sa() { return this.b.me.peran === 'SUPERADMIN'; }, mgr() { return this.b.me.peran !== 'STAF'; }, izin(k) { return this.sa() || this.b.me.izin.some(x => x.izin === k); },
  token(t) { API.token = t; Simpan.taruh('token', { t, id: this.id }); },
  pasang(b) { this.b = b; this.id = b.me.id; Data.taruh('boot', {}, b); Simpan.taruh('boot', b); try { localStorage.setItem('sisog_tampil', JSON.stringify({ nama: b.studio.nama, panjang: b.studio.panjang, tagline: b.studio.tagline, logo: b.studio.logo, login: b.studio.login, tema: b.studio.tema })); } catch (e) { } },
  /* Login dan seluruh data awal datang dalam satu panggilan. */
  async masuk(d) {
    API.token = ''; const s = [['boot', {}], ['task.list', {}], ['notif.list', {}], ['pengumuman.list', {}], ['absen.saya', {}], ['chat.ruang', {}]], r = await API.panggil('auth.masuk', { username: d.username, password: d.password }, { sesudah: s });
    Data.c = {}; Data.epoch++; this.id = r.data.id; this.token(r.data.token); API.vd = r.vd; if (!r.sesudah[0].ok) throw new Galat(r.sesudah[0].error); r.sesudah.forEach((x, i) => { if (x.ok) Data.taruh(s[i][0], s[i][1], x.data); }); this.pasang(r.sesudah[0].data);
    if (this.b.me.wajib_ganti) { this.awal = d.password; awalAkun(); } else if (!this.b.me.setuju_absen) awalAkun(); else Shell.mulai();
  },
  async muat() { const s = [['boot', {}], ['task.list', {}], ['notif.list', {}], ['pengumuman.list', {}], ['absen.saya', {}], ['chat.ruang', {}]], d = await Promise.all(s.map(x => Data.jaring(x[0], x[1], Data.k(x[0], x[1]), false))); this.pasang(d[0]); },
  async pref(p) { this.b.me.pref = p; Shell.tema(); await T('pref.simpan', { data: p }, { sesudah: [['boot', {}]] }); },
  akhir(p) { if (!API.token) return; API.token = ''; this.b = null; Simpan.hapus(); Data.c = {}; Data.epoch++; clearTimeout(Detak.t); while (UI.tumpukan.length) UI.tumpukan[0].tutup(); history.replaceState(null, '', '#/masuk'); Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); Akun.gambar(); if (p) Akun.pesan(p, 'wr'); }
};
const MENU = [
  ['Pekerjaan', [['dashboard', 'Dashboard', 'layout-dashboard'], ['task', () => Sesi.mgr() ? 'Semua Task' : 'Task Saya', 'square-check'], ['disposisi', 'Disposisi', 'send'], ['pemeriksaan', 'Pemeriksaan', 'eye'], ['persetujuan', 'Persetujuan', 'badge-check'], ['rutin', 'Task Rutin', 'repeat'], ['kalender', () => Sesi.mgr() ? 'Kalender Tim' : 'Kalender', 'calendar']]],
  ['Tim', [['absensi', 'Absensi', 'map-pin'], ['chat', 'Chat', 'message-circle'], ['pengumuman', 'Pengumuman', 'megaphone'], ['skor', 'Skor Saya', 'award'], ['laporan', 'Laporan & KPI', 'chart-column'], ['dokumen', 'Dokumen', 'file-text'], ['kontak', 'Kontak & Blast', 'contact']]],
  ['Administrasi', [['organisasi', 'Organisasi', 'users'], ['lokasi', 'Lokasi & Jadwal', 'map'], ['studio', 'Studio', 'palette'], ['sistem', 'Sistem', 'settings-2']]],
  ['Akun', [['pengaturan', 'Pengaturan', 'settings']]]
];
const Shell = {
  tema() { const s = Sesi.b.studio.tema, p = (Sesi.b.me.pref || {}).tema || {}; terapTema({ ...s, ...p }); },
  menu() { const u = Sesi.b.studio.menu || {}, x = Sesi.b.studio.urutan || []; return MENU.map(([g, l]) => [g, l.filter(m => !Hal[m[0]].boleh || Hal[m[0]].boleh()).map(m => ({ id: m[0], nama: (u[m[0]] || {}).nama || (typeof m[1] === 'function' ? m[1]() : m[1]), ikon: m[2] })).sort((a, b) => { const i = x.indexOf(a.id), j = x.indexOf(b.id); return i < 0 || j < 0 ? 0 : i - j; })]).filter(g => g[1].length); },
  tautan(m) { return h`<a href="#/${m.id}" data-m="${m.id}">${ik(m.ikon)}<span class="pot">${m.nama}</span><span class="hit" data-n="${m.id}" hidden></span></a>`; },
  mulai() { this.tema(); this.gambar(); if (/^#\/(masuk|lupa)?$|^$/.test(location.hash)) history.replaceState(null, '', '#/dashboard'); Router.tampil(); Detak.mulai(); setTimeout(() => { Data.siapkan([['foto.semua', {}]]); const d = []; this.menu().flatMap(g => g[1]).forEach(m => { const hl = Hal[m.id]; if (hl.muat && !hl.lambat) try { d.push(...hl.muat({ id: m.id, arg: '', q: {}, s: hl.st = hl.st || {} })); } catch (e) { } }); Data.siapkan(d); }, 350);
    if (Sesi.sa() && !window.SISOG_DEMO && location.protocol === 'https:' && !Simpan.ambil('url')) { Simpan.taruh('url', 1); API.panggil('sistem.info', {}, { diam: true }).then(r => { if (!r.data.setelan.app_url) T('sistem.simpan', { setelan: { app_url: location.origin + location.pathname } }, { diam: true }); }).catch(() => { }); } },
  gambar() {
    const b = Sesi.b, s = b.studio, bw = [['dashboard', 'Dashboard', 'layout-dashboard'], ['task', 'Task', 'square-check'], ['absensi', 'Absen', 'camera'], ['chat', 'Chat', 'message-circle']];
    $('#app').innerHTML = h`<aside class="sisi"><a href="#/dashboard">${merek(s, 'Shakta Group')}</a><nav class="menu" aria-label="Menu utama">${this.menu().map(([g, l]) => h`${Sesi.mgr() && h`<b>${g}</b>`}${l.map(this.tautan)}`)}</nav><button class="keluar" data-g="keluar">${ik('log-out')}Keluar</button></aside>
    <header class="atas"><a class="hanya-hp" href="#/dashboard">${merek({ ...s, nama: s.nama }, ' ')}</a><div class="cari">${ik('search')}<input type="search" id="cariU" data-i="cariUmum" placeholder="${Sesi.mgr() ? 'Cari task, staff, perusahaan...' : 'Cari task atau agenda saya...'}" aria-label="Cari" autocomplete="off"><div class="hasil" id="hsl" hidden></div></div><span class="jam" id="jam"></span><button class="ikon hanya-hp" data-g="cariHp" aria-label="Cari">${ik('search')}</button><div style="position:relative"><button class="ikon" data-g="notif" aria-label="Notifikasi" aria-expanded="false">${ik('bell')}<span class="hit" data-n="notif" hidden></span></button><div id="pn"></div></div><a class="saya" href="#/pengaturan">${av(b.me.id)}<span>${b.me.nama}<small>${jbt(b.me.id)}</small></span></a></header>
    <main id="isi" tabindex="-1"></main><nav class="bawah" aria-label="Menu bawah">${bw.map(x => h`<a href="#/${x[0]}" data-m="${x[0]}" class="${x[0] === 'absensi' ? 'ab' : ''}">${x[0] === 'absensi' ? h`<i>${ik(x[2], 'l')}</i>` : ik(x[2])}${x[1]}<span class="hit" data-n="${x[0]}" hidden></span></a>`)}<button data-g="lain">${ik('menu')}Lainnya<span class="hit" data-n="lain" hidden></span></button></nav>`; this.jam(); this.angka();
  },
  tandai(id) { const i = { tugas: 'task', buat: 'task' }[id] || id; $$('[data-m]').forEach(a => { a.classList.toggle('on', a.dataset.m === i); if (a.dataset.m === i) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); const o = $('.sisi .on'); if (o) o.scrollIntoView({ block: 'nearest' }); const p = $('#pn'); if (p) p.innerHTML = ''; },
  jam() { const e = $('#jam'); if (e) { const w = wkt(kini()), d = w.slice(0, 10); e.textContent = HR[dow(d)] + ', ' + tglP(d) + (tglP(d).split(' ').length < 3 ? ' ' + d.slice(0, 4) : '') + ' | ' + w.slice(11, 16) + ' WIB'; } },
  hitung() {
    const t = Data.lihat('task.list') || [], me = Sesi.id, n = Data.lihat('notif.list') || [], p = (Data.lihat('pengumuman.list') || {}).daftar || [], a = Data.lihat('pengajuan.list') || [], z = Data.lihat('izin.list') || [];
    return { task: Sesi.mgr() ? 0 : t.filter(x => (x.pelaksana_id === me && x.status === 'Didisposisi') || (x.supervisor_id === me && x.status === 'Diperiksa Supervisor')).length, disposisi: t.filter(x => x.status === 'Menunggu Disposisi').length, pemeriksaan: t.filter(x => x.status === 'Diperiksa Pimpinan' || (x.status === 'Diperiksa Supervisor' && x.supervisor_id === me)).length, persetujuan: a.filter(x => x.status === 'Menunggu').length + z.filter(x => x.status === 'Menunggu').length, chat: (Data.lihat('chat.ruang') || []).reduce((s, r) => s + r.belum, 0), pengumuman: p.filter(x => !x.sudah).length, notif: n.filter(x => !x.dibaca).length };
  },
  angka() { if (!Sesi.b || !$('.sisi')) return; const c = this.hitung(); c.lain = (Sesi.mgr() ? c.disposisi + c.pemeriksaan + c.persetujuan : 0) + c.pengumuman; $$('[data-n]').forEach(e => { const v = c[e.dataset.n] || 0; e.hidden = !v; e.textContent = v > 99 ? '99+' : v; }); }
};
/* ---------- Detak: mengetahui data baru tanpa membebani server ---------- */
const Detak = {
  t: 0, v: null, gerak: Date.now(),
  mulai() { clearTimeout(this.t); this.jadwal(); }, jadwal() { const c = Router.kini && Router.kini.id === 'chat'; this.t = setTimeout(() => this.cek(), c ? 5000 : Date.now() - this.gerak > 180000 ? 120000 : 30000); },
  async cek() {
    clearTimeout(this.t); if (!API.token) return; if (document.hidden) return;
    try {
      const v = (await API.panggil('denyut', {}, { diam: true })).data, l = this.v || {}; this.v = v; if (!API.token) return;
      if (v.data !== API.vd) { API.vd = v.data;['task', 'absen', 'pengumuman', 'pengajuan', 'izin', 'rutin', 'template', 'laporan', 'lokasi', 'dok', 'kontak', 'studio', 'foto'].forEach(k => Data.basikan(k)); Data.jaring('boot', {}, 'boot|{}', true).then(b => { if (b && JSON.stringify(b) !== JSON.stringify(Sesi.b)) { const g = JSON.stringify([b.studio, b.me.peran, b.me.izin, b.me.nama]) !== JSON.stringify([Sesi.b.studio, Sesi.b.me.peran, Sesi.b.me.izin, Sesi.b.me.nama]); Sesi.pasang(b); if (g && !(Router.kini && Router.kini.hal.beku)) { Shell.tema(); Shell.gambar(); Shell.tandai(Router.kini.id); Router.tampil(); } } }); Router.diam(); if (Data.lihat('task.list')) Data.jaring('task.list', {}, 'task.list|{}', true); }
      if (l.chat && v.chat !== l.chat) { Data.basikan('chat'); Data.jaring('chat.ruang', {}, 'chat.ruang|{}', true).then(() => { Shell.angka(); if (Router.kini && Router.kini.id === 'chat') Obrolan.baru(); }); }
      if (l.notif && v.notif !== l.notif) { const s = new Set((Data.lihat('notif.list') || []).map(x => x.id)); Data.jaring('notif.list', {}, 'notif.list|{}', true).then(n => { (n || []).filter(x => !s.has(x.id) && !x.dibaca).slice(0, 2).forEach(x => UI.toast(h`<b>${x.judul}</b><br>${x.isi}`, 'nf', x.link)); Shell.angka(); }); }
    } catch (e) { } this.jadwal();
  }
};
['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, () => { Detak.gerak = Date.now(); }, { passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && Sesi.b && API.token) Detak.cek(); });
setInterval(() => Shell.jam(), 1000);
Umum.keluar = () => UI.tanya('Keluar dari aplikasi?', 'Anda perlu memasukkan password untuk masuk kembali.', { ya: 'Keluar', ikon: 'log-out' }).then(y => y && Sesi.akhir());
Umum.lain = () => UI.modal({ judul: 'Menu', laci: true, kaki: h`<button type="button" class="b bg" data-g="keluar">${ik('log-out')}Keluar</button>`, isi: h`<nav class="menu">${Shell.menu().map(([g, l]) => h`${Sesi.mgr() && h`<b>${g}</b>`}${l.map(Shell.tautan)}`)}</nav>`, pasang: () => { Shell.angka(); Shell.tandai(Router.kini.id); } });
Umum.notif = t => {
  const p = $('#pn'); if (p.innerHTML) { p.innerHTML = ''; t.setAttribute('aria-expanded', 'false'); return; } t.setAttribute('aria-expanded', 'true'); const l = Data.lihat('notif.list') || [], hr = hariIni(), br = x => h`<a class="brs" href="${x.link || '#/dashboard'}" data-g="bukaNotif" data-id="${x.id}" style="${x.dibaca ? 'background:none' : ''}"><span class="bul ${{ TASK_BARU: 'br', HASIL: 'ok', REMINDER: 'wr', PENGAJUAN: 'nf', IZIN: 'nf', PERIKSA: 'nf' }[x.jenis] || ''}" style="width:36px;height:36px">${ik({ TASK_BARU: 'send', HASIL: 'circle-check', REMINDER: 'clock', PENGAJUAN: 'badge-check', IZIN: 'calendar', PERIKSA: 'eye', PENGUMUMAN: 'megaphone' }[x.jenis] || 'bell', 's')}</span><div class="min0"><b>${x.judul}</b><div class="kecil redup praline" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${x.isi}</div><div class="kecil redup">${lalu(x.waktu)}</div></div></a>`, a = l.filter(x => x.waktu.slice(0, 10) === hr), b = l.filter(x => x.waktu.slice(0, 10) !== hr);
  p.innerHTML = h`<div class="pop"><div class="antara"><h3>Notifikasi</h3>${l.some(x => !x.dibaca) && h`<button class="b t s" data-g="bacaSemua">Tandai semua dibaca</button>`}</div>${l.length ? h`${a.length > 0 && h`<span class="kecil redup">Hari Ini</span>${a.map(br)}`}${b.length > 0 && h`<span class="kecil redup">Sebelumnya</span>${b.map(br)}`}` : UI.kosong('bell', 'Semua sudah dibaca')}</div>`;
};
function bacaNotif(id) { const l = Data.lihat('notif.list') || []; Data.taruh('notif.list', {}, l.map(x => !id || x.id === id ? { ...x, dibaca: 'Y' } : x)); Shell.angka(); API.panggil('notif.baca', id ? { id } : {}, { diam: true, rid: 'n' + Date.now() }).catch(() => { }); }
Umum.bacaSemua = () => { bacaNotif(); $('#pn').innerHTML = ''; }; Umum.bukaNotif = t => { bacaNotif(t.dataset.id); $('#pn').innerHTML = ''; pergi(t.getAttribute('href')); };
document.addEventListener('pointerdown', e => { if ($('#pn') && $('#pn').innerHTML && !e.target.closest('#pn') && !e.target.closest('[data-g=notif]')) $('#pn').innerHTML = ''; if ($('#hsl') && !e.target.closest('.cari')) $('#hsl').hidden = true; });
function hasilCari(q) { q = q.toLowerCase().trim(); if (!q) return ''; const ada = s => String(s || '').toLowerCase().includes(q), t = (Data.lihat('task.list') || []).filter(x => ada(x.judul) || (Sesi.mgr() && ada(nm(x.pelaksana_id))) || ada(ref('perusahaan', x.perusahaan_id))).slice(0, 8), a = ((Data.lihat('pengumuman.list') || {}).agenda || []).filter(x => ada(x.judul)).slice(0, 3), m = Shell.menu().flatMap(g => g[1]).filter(x => ada(x.nama)).slice(0, 3); return h`${m.map(x => h`<a href="#/${x.id}" class="rata">${ik(x.ikon, 's')}${x.nama}</a>`)}${t.map(x => h`<a href="#/tugas/${x.id}"><b>${x.judul}</b><div class="kecil redup">${x.status} · ${ref('perusahaan', x.perusahaan_id)}${Sesi.mgr() && x.pelaksana_id && ' · ' + nm(x.pelaksana_id)}</div></a>`)}${a.map(x => h`<a href="#/kalender"><b>${x.judul}</b><div class="kecil redup">Agenda ${tglJam(x.mulai)}</div></a>`)}${!t.length && !a.length && !m.length && h`<div class="redup" style="padding:12px">Tidak ditemukan.</div>`}`; }
Umum.cariUmum = t => { const e = t.id === 'cariH' ? $('#hslH') : $('#hsl'); e.innerHTML = hasilCari(t.value); e.hidden = !t.value.trim(); };
Umum.cariHp = () => UI.modal({ judul: 'Cari', kaki: false, isi: h`<input class="in" type="search" id="cariH" data-i="cariUmum" placeholder="Ketik judul task..." aria-label="Cari"><div id="hslH" class="hasil" style="position:static;box-shadow:none;border:0;padding:0" hidden></div>` });
addEventListener('hashchange', () => { if ($('#hsl')) { $('#hsl').hidden = true; $('#cariU').value = ''; } if (/^#\/verifikasi\//.test(location.hash) || !Sesi.b) { Akun.s = Akun.s || TAMPIL; Akun.gambar(); } else if (/^#\/(masuk|lupa)/.test(location.hash)) location.replace('#/dashboard'); else { if (!$('#isi')) Shell.gambar(); Router.tampil(); } });

/* ---------- Mulai ---------- */
(async function () {
  document.body.insertAdjacentHTML('beforeend', '<div id="muat"></div><div id="tos" aria-live="polite"></div>');
  if (window.SISOG_DEMO_SIAP) await window.SISOG_DEMO_SIAP;
  if (/^#\/verifikasi\//.test(location.hash)) { Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); return Akun.gambar(); }
  const t = Simpan.ambil('token'), b = Simpan.ambil('boot');
  if (t && b && !b.me.wajib_ganti) { API.token = t.t; Sesi.b = b; Sesi.id = b.me.id; Data.pulih(); Data.c['boot|{}'] = { d: b, t: 0, basi: true }; Shell.mulai(); Data.jaring('boot', {}, 'boot|{}', true).then(n => { if (n && JSON.stringify(n) !== JSON.stringify(Sesi.b)) { Sesi.pasang(n); Shell.tema(); Shell.gambar(); Shell.tandai(Router.kini.id); Router.ulang(); } }); }
  else { Akun.s = Simpan.ambil('tampil') || TAMPIL; terapTema({ ...Akun.s.tema, mode: 'terang' }); Akun.gambar(); if (!window.SISOG_DEMO && window.SISOG_CONFIG.GAS_URL) fetch(window.SISOG_CONFIG.GAS_URL + '?w=1', { mode: 'no-cors' }).catch(() => { }); Akun.tampilan(); }
  if ('serviceWorker' in navigator && !window.SISOG_DEMO && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => { });
  let pasang; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; if (!Simpan.ambil('pasang')) setTimeout(() => { if (Sesi.b && pasang) { Simpan.taruh('pasang', 1); UI.toast(h`Pasang SISOG di layar utama agar lebih cepat dibuka. <button class="b s" data-g="pasang">Pasang</button>`, 'nf'); } }, 15000); }); Umum.pasang = () => { if (pasang) pasang.prompt(); pasang = null; };
})();
