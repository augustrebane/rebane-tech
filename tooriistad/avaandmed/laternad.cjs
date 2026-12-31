// Avaandmete esilehe suure kasti „Kui paljud on juba hääletanud?“ taust: samad laternad mis lehel valimisohtu, aga ilma joonte ja nimedeta, et loendur oleks loetav.
// Kasutus: node tooriistad/avaandmed/laternad.cjs → eestiavaandmed/valimisohtu/taust.webp (1200 × 640)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); const pilt = await p.evaluate(() => {
    const W = 1200, H = 640, C = document.createElement('canvas'); C.width = W; C.height = H; const c = C.getContext('2d'); let s = 7; const juhus = () => (s = s * 16807 % 2147483647) / 2147483647;
    const g = c.createLinearGradient(0, 0, 0, H); [[0, '#0a0f2f'], [.55, '#1a1f58'], [1, '#4b3668']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { c.globalAlpha = .15 + juhus() * .5; c.fillStyle = '#dfe6ff'; c.beginPath(); c.arc(juhus() * W, juhus() * H * .8, .6 + juhus() * 1.1, 0, 7); c.fill(); } c.globalAlpha = 1;
    const kuma = (x, y, r, a) => { const k = c.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(255,190,110,${a})`); k.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = k; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    // [x, y, laius, heledus]: kaugemad on väiksemad ja tuhmimad
    const L = [[262, 78, 13, .4], [372, 128, 15, .5], [452, 52, 18, .55], [548, 116, 24, .7], [640, 46, 17, .5], [728, 112, 36, .95], [838, 58, 27, .8], [880, 214, 28, .8], [985, 128, 52, 1], [1096, 236, 40, .95], [1062, 392, 24, .55]];
    for (const [x, y, l, a] of L.sort((p, q) => p[2] - q[2])) {
      const k = l * 1.32, n = (juhus() - .5) * .16; kuma(x, y, l * 3.1, .34 * a); c.save(); c.translate(x, y); c.rotate(n); c.globalAlpha = a;
      const v = c.createLinearGradient(0, -k * .6, 0, k * .5); v.addColorStop(0, '#ef9f4a'); v.addColorStop(.55, '#ffc877'); v.addColorStop(1, '#fff1cd'); c.fillStyle = v;
      c.beginPath(); c.moveTo(-l * .32, k * .5); c.quadraticCurveTo(-l * .64, -k * .2, -l * .32, -k * .5); c.quadraticCurveTo(0, -k * .68, l * .32, -k * .5); c.quadraticCurveTo(l * .64, -k * .2, l * .32, k * .5); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(170,84,30,.25)'; c.lineWidth = Math.max(.8, l * .025); for (const q of [-.16, .16]) { c.beginPath(); c.moveTo(l * q, k * .5); c.quadraticCurveTo(l * q * 2.1, -k * .15, l * q, -k * .55); c.stroke(); }
      c.fillStyle = '#7a4a34'; c.fillRect(-l * .33, k * .48, l * .66, Math.max(1.5, l * .075)); c.restore(); c.globalAlpha = 1;
    }
    return C.toDataURL('image/webp', .84);
  }); fs.writeFileSync(path.join(__dirname, '../../eestiavaandmed/valimisohtu/taust.webp'), Buffer.from(pilt.split(',')[1], 'base64')); await b.close();
})();
