/* Ikon aplikasi dari logo Studio. ?u=192 atau 512 untuk Android dan laptop, ?u=mask untuk Android, ?u=180 untuk iPhone. */
const { tampilan, logoPng, susun, tanda } = require('./_alat.js');
const UKURAN = { 192: [192, .08, .18, 'ikon-192'], 512: [512, .08, .18, 'ikon-512'], mask: [512, .17, 0, 'ikon-maskable'], 180: [180, .09, 0, 'apple'] };
module.exports = async (req, res) => {
  const q = new URL(req.url, 'http://x').searchParams, u = UKURAN[q.get('u')] || UKURAN[512];
  try {
    const v = q.get('v'), s = await tampilan(v), g = await logoPng(s); let b, t = 'image/png';
    if (g) b = susun(g, u[0], u[1], u[2]); else if (s.logo && q.get('u') === 'logo') { t = s.logo.slice(5, s.logo.indexOf(';')); b = Buffer.from(s.logo.split(',')[1], 'base64'); } else throw new Error('Logo belum diatur.');
    res.statusCode = 200; res.setHeader('Content-Type', t); res.setHeader('Cache-Control', v && v === tanda(s) ? 'public, max-age=86400, s-maxage=2592000' : 'no-store'); res.end(b);
  } catch (e) { console.error('ikon', e.message); res.statusCode = 302; res.setHeader('Cache-Control', 'no-store'); res.setHeader('Location', '/img/' + u[3] + '.png'); res.end(); }
};
