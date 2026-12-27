/* Dipakai api/ikon.js dan api/manifest.js di Vercel: membaca tampilan yang diterbitkan di Studio lalu mengolah logonya.
   Hanya memakai data publik halaman login. Tidak ada kunci atau password di sini. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
let alamat = '';
/* Alamat backend dibaca dari js/config.js yang sama dengan aplikasi, jadi tidak perlu diatur lagi di Vercel. */
async function gas() {
  if (process.env.SISOG_UJI_GAS) return process.env.SISOG_UJI_GAS; if (alamat) return alamat; let t = ''; try { t = fs.readFileSync(path.join(__dirname, '..', 'js', 'config.js'), 'utf8'); } catch (e) { t = await (await fetch('https://' + (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL) + '/js/config.js')).text(); }
  const m = /https:\/\/script\.google\.com\/(?:a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec/.exec(t); if (!m) throw new Error('GAS_URL di js/config.js belum diisi.'); return alamat = m[0];
}
async function panggil(aksi, data) { const r = await fetch(await gas(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ aksi, data: data || {} }), signal: AbortSignal.timeout(25000) }), j = await r.json(); if (!j.ok) throw new Error((j.error || {}).pesan || 'Server menolak.'); return j.data; }
let simpan = null;
/* Disimpan satu menit di memori supaya beberapa ukuran ikon tidak memanggil server berkali-kali. */
async function tampilan(v) { if (simpan && Date.now() - simpan.t < 60000 && (!v || v === tanda(simpan.d))) return simpan.d; const d = await panggil('publik.tampilan'); simpan = { t: Date.now(), d }; return d; }
let gambarS = null;
/* Logo sebagai PNG. Versi 512 piksel dipakai jika ada. */
async function logoPng(s) { const k = (s.ikon && s.ikon.id) || (s.logo || '').length + (s.logo || '').slice(-24); if (gambarS && gambarS.k === k) return gambarS.g; let b = null; if (s.ikon && s.ikon.id) b = Buffer.from((await panggil('publik.media', { id: s.ikon.id })).b64, 'base64'); else if (/^data:image\/png/.test(s.logo || '')) b = Buffer.from(s.logo.split(',')[1], 'base64'); if (!b) return null; const g = pangkas(baca(b)); gambarS = { k, g }; return g; }
const tanda = s => s.logo ? String((s.ikon && s.ikon.id) || s.logo.length + s.logo.slice(-12)).replace(/[^\w-]/g, '') : '';

/* PNG 8 bit tanpa pustaka tambahan, menjadi piksel RGBA. */
function baca(b) {
  if (b.readUInt32BE(0) !== 0x89504e47) throw new Error('Bukan PNG.'); let p = 8, w, h, jn, pal, tr; const d = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), x = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = x.readUInt32BE(0); h = x.readUInt32BE(4); jn = x[9]; if (x[8] !== 8 || x[12] || w > 4096 || h > 4096) throw new Error('Jenis PNG tidak didukung.'); } else if (t === 'PLTE') pal = x; else if (t === 'tRNS') tr = x; else if (t === 'IDAT') d.push(x); else if (t === 'IEND') break; p += n + 12; }
  const c = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[jn], r = zlib.inflateSync(Buffer.concat(d)), l = w * c, a = Buffer.alloc(l * h), o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) { const f = r[y * (l + 1)]; for (let i = 0; i < l; i++) { const v = r[y * (l + 1) + 1 + i], k = i >= c ? a[y * l + i - c] : 0, u = y ? a[(y - 1) * l + i] : 0, q = y && i >= c ? a[(y - 1) * l + i - c] : 0; let g = 0; if (f === 1) g = k; else if (f === 2) g = u; else if (f === 3) g = (k + u) >> 1; else if (f === 4) { const e = k + u - q, A = Math.abs(e - k), B = Math.abs(e - u), C = Math.abs(e - q); g = A <= B && A <= C ? k : B <= C ? u : q; } a[y * l + i] = v + g; } }
  for (let i = 0; i < w * h; i++) { const s = i * c, t = i * 4; let R, G, B, A = 255; if (jn === 3) { const n = a[s]; R = pal[n * 3]; G = pal[n * 3 + 1]; B = pal[n * 3 + 2]; if (tr && n < tr.length) A = tr[n]; } else if (jn === 0 || jn === 4) { R = G = B = a[s]; if (jn === 4) A = a[s + 1]; } else { R = a[s]; G = a[s + 1]; B = a[s + 2]; if (jn === 6) A = a[s + 3]; } o[t] = R; o[t + 1] = G; o[t + 2] = B; o[t + 3] = A; }
  return { w, h, p: o };
}
/* Buang tepi kosong (transparan atau putih) agar logo tidak tampak kecil di layar HP. */
function pangkas(g) { let a = g.w, b = g.h, c = -1, d = -1; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const i = (y * g.w + x) * 4, p = g.p; if (p[i + 3] > 12 && !(p[i] > 247 && p[i + 1] > 247 && p[i + 2] > 247)) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } } return c < 0 ? { ...g, x0: 0, y0: 0, lw: g.w, lh: g.h } : { ...g, x0: a, y0: b, lw: c - a + 1, lh: d - b + 1 }; }
/* Logo di tengah kotak putih n x n. sisi = jarak tepi, sudut = kelengkungan. */
function susun(g, n, sisi, sudut) {
  const m = n * (1 - 2 * sisi), s = Math.min(m / g.lw, m / g.lh), w = g.lw * s, h = g.lh * s, X = (n - w) / 2, Y = (n - h) / 2, o = Buffer.alloc(n * n * 4), r = n * sudut, N = 4;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let R = 0, G = 0, B = 0, A = 0, K = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const px = x + (i + .5) / N, py = y + (j + .5) / N; if (r) { const dx = Math.max(r - px, px - (n - r), 0), dy = Math.max(r - py, py - (n - r), 0); if (dx * dx + dy * dy > r * r) continue; } K++;
      const u = (px - X) / s, v = (py - Y) / s; if (u < 0 || v < 0 || u >= g.lw || v >= g.lh) continue;
      const fx = Math.max(0, Math.min(g.lw - 1, u - .5)), fy = Math.max(0, Math.min(g.lh - 1, v - .5)), ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy;
      for (let q = 0; q < 4; q++) { const kx = Math.min(g.lw - 1, ix + (q & 1)), ky = Math.min(g.lh - 1, iy + (q >> 1)), bb = ((q & 1) ? tx : 1 - tx) * ((q >> 1) ? ty : 1 - ty); if (!bb) continue; const t = ((g.y0 + ky) * g.w + g.x0 + kx) * 4, al = g.p[t + 3] / 255 * bb; R += g.p[t] * al; G += g.p[t + 1] * al; B += g.p[t + 2] * al; A += al; }
    }
    const t = (y * n + x) * 4; if (K) { o[t] = Math.round((R + 255 * (K - A)) / K); o[t + 1] = Math.round((G + 255 * (K - A)) / K); o[t + 2] = Math.round((B + 255 * (K - A)) / K); o[t + 3] = Math.round(K / (N * N) * 255); }
  }
  return tulis(o, n);
}
const TC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function tulis(p, n) {
  const b = (t, d) => { const x = Buffer.concat([Buffer.from(t, 'latin1'), d]), a = Buffer.alloc(4), z = Buffer.alloc(4); let c = 0xffffffff; for (const v of x) c = TC[(c ^ v) & 255] ^ (c >>> 8); a.writeUInt32BE(d.length); z.writeUInt32BE((c ^ 0xffffffff) >>> 0); return Buffer.concat([a, x, z]); }, h = Buffer.alloc(13), r = Buffer.alloc((n * 4 + 1) * n);
  h.writeUInt32BE(n, 0); h.writeUInt32BE(n, 4); h[8] = 8; h[9] = 6; for (let y = 0; y < n; y++) p.copy(r, y * (n * 4 + 1) + 1, y * n * 4, (y + 1) * n * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), b('IHDR', h), b('IDAT', zlib.deflateSync(r, { level: 9 })), b('IEND', Buffer.alloc(0))]);
}
module.exports = { tampilan, logoPng, susun, tanda };
