// Seente joonised lehtedele „Seeneaeg“ ja „Seenekaart“. Vajab lõuendit `c` (yhis/lava.js). Teksti siin ei ole, seepärast ei ole ka ingliskeelset koopiat.
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ovaal = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); }, kuju = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, triip = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
/** Üks seen, jalg punktis (x, y), kõrgus h. */
function seen(l, v, x, y, h) {
  c.save(); c.translate(x, y); c.scale(h / 100, h / 100); ovaal(0, 3, 34, 7, 0, 'rgba(5,12,20,.35)');
  const jalg = (a, b, k, w = '#f3ead8') => kuju(w, () => { c.moveTo(-a, -k); c.quadraticCurveTo(-a * .8, -k * .5, -b, 0); c.quadraticCurveTo(0, 7, b, 0); c.quadraticCurveTo(a * .8, -k * .5, a, -k); c.closePath(); }), vari = f => { c.save(); c.beginPath(); f(); c.clip(); ovaal(26, -52, 42, 60, 0, 'rgba(30,15,40,.2)'); c.restore(); };
  if (l === 'lehter') {
    const f = () => { c.moveTo(-42, -78); c.bezierCurveTo(-30, -48, -13, -40, -10, 0); c.quadraticCurveTo(0, 6, 10, 0); c.bezierCurveTo(13, -40, 32, -46, 44, -80); c.bezierCurveTo(36, -90, 24, -76, 14, -84); c.bezierCurveTo(2, -92, -12, -76, -22, -84); c.bezierCurveTo(-32, -88, -38, -84, -42, -78); c.closePath(); };
    kuju(v, f); vari(f); for (let i = -3; i < 4; i++) triip('rgba(80,40,0,.28)', 2.4, () => { c.moveTo(i * 3, -22); c.quadraticCurveTo(i * 5, -48, i * 11, -70); });
  } else if (l === 'aju') {
    jalg(14, 18, 34); for (const [a, b, r] of [[-22, -48, 21], [20, -50, 22], [-2, -66, 25], [-14, -40, 16], [14, -38, 16]]) ketas(a, b, r, v); for (const [a, b, r] of [[-22, -50, 11], [18, -54, 12], [-2, -70, 13], [4, -46, 10]]) triip('rgba(45,15,10,.55)', 4, () => c.arc(a, b, r, .4, 4.4));
  } else if (l === 'puravik') {
    jalg(15, 25, 56, '#efe2c8'); for (let i = 0; i < 9; i++) ovaal(-10 + (i * 7) % 21, -8 - (i * 11) % 42, 1.6, 4, 0, 'rgba(90,70,50,.4)');
    const f = () => { c.moveTo(-46, -54); c.bezierCurveTo(-46, -104, 46, -104, 46, -54); c.quadraticCurveTo(0, -42, -46, -54); c.closePath(); }; ovaal(0, -53, 42, 8, 0, '#e9d9a4'); kuju(v, f); vari(f); ovaal(-15, -80, 13, 6, -.4, 'rgba(255,255,255,.28)');
  } else if (l === 'riisikas') {
    jalg(10, 12, 62, '#e6a066'); kuju('#d57f3b', () => { c.moveTo(-40, -76); c.quadraticCurveTo(-14, -50, 0, -50); c.quadraticCurveTo(14, -50, 40, -76); c.closePath(); }); ovaal(0, -77, 44, 12, 0, v);
    triip('rgba(130,60,20,.4)', 2.4, () => c.ellipse(0, -76, 32, 8, 0, 0, 7)); triip('rgba(130,60,20,.4)', 2.4, () => c.ellipse(0, -75, 18, 4.6, 0, 0, 7)); ovaal(0, -75, 9, 2.6, 0, 'rgba(90,110,60,.5)');
  } else {
    jalg(8, 13, 70, '#f6f1e6'); kuju('#fffaf0', () => { c.moveTo(-13, -50); c.quadraticCurveTo(0, -40, 13, -50); c.lineTo(9, -56); c.lineTo(-9, -56); c.closePath(); });
    const f = () => { c.moveTo(-46, -64); c.bezierCurveTo(-40, -108, 40, -108, 46, -64); c.quadraticCurveTo(0, -54, -46, -64); c.closePath(); }; ovaal(0, -63, 43, 7, 0, '#efe6d2'); kuju(v, f); vari(f);
    if (l === 'tapiline') for (const [a, b, r] of [[-26, -74, 5.5], [-8, -88, 5], [12, -78, 6.5], [29, -72, 4.5], [-12, -70, 4], [24, -87, 3.6]]) ovaal(a, b, r, r * .72, 0, '#fff6e8'); else ovaal(-14, -84, 12, 5, -.4, 'rgba(255,255,255,.35)');
  }
  c.restore();
}
