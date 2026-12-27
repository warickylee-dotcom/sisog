/* Identitas aplikasi saat dipasang: nama, warna, dan ikon mengikuti tampilan yang diterbitkan di Studio. */
const { tampilan, logoPng, tanda } = require('./_alat.js');
module.exports = async (req, res) => {
  try {
    const m0 = new URL(req.url, 'http://x').searchParams.get('v'), s = await tampilan(m0), v = tanda(s); if (!v) throw new Error('Logo belum diatur.'); const png = await logoPng(s), i = (u, n, p) => ({ src: '/api/ikon?u=' + u + '&v=' + v, sizes: n + 'x' + n, type: 'image/png', ...(p ? { purpose: p } : {}) });
    const m = { name: s.nama + ' - ' + s.panjang, short_name: s.nama, description: s.login && s.login.ket || s.panjang, lang: 'id', start_url: '/index.html', scope: '/', display: 'standalone', background_color: '#FFFFFF', theme_color: (s.tema || {}).tombol || '#C2410C',
      icons: png ? [i(192, 192), i(512, 512), i('mask', 512, 'maskable')] : [{ src: '/api/ikon?u=logo&v=' + v, sizes: '160x160', type: s.logo.slice(5, s.logo.indexOf(';')) }],
      shortcuts: [{ name: 'Absen', url: '/index.html#/absensi' }, { name: 'Task Saya', url: '/index.html#/task' }] };
    res.statusCode = 200; res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8'); res.setHeader('Cache-Control', m0 === v ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=604800' : 'no-store'); res.end(JSON.stringify(m));
  } catch (e) { console.error('manifest', e.message); res.statusCode = 404; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json'); res.end('{}'); }
};
