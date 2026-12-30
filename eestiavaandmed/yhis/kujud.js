// Joonistusvõtted lõuendil: kettad, kujundid, jooned ja inimkujud. Vajab lava.js abisid (c, laius, kast)
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
/** Täidetud kujund: `f` paneb punktid paika. */
const taida = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); };
/** Ümarate otstega joon. */
const kriips = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); c.lineCap = 'butt'; };
/** Tekst ilma ääreta. */
const kiri = (t, x, y, k, v = '#fff', p = 700) => { laius(t, k, p); c.textAlign = 'center'; c.fillStyle = v; c.fillText(t, x, y); c.textAlign = 'left'; };
/** Juhuslikud arvud, iga kord ühes ja samas järjekorras. */
const juhus = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/** Seisev inimene: `h` on kõrgus, (x, y) jalgade koht. */
function inim(x, y, h, v, seelik) {
  ketas(x, y - h * .84, h * .155, v); c.beginPath(); if (seelik) { c.moveTo(x - h * .09, y - h * .66); c.lineTo(x + h * .09, y - h * .66); c.lineTo(x + h * .235, y - h * .14); c.lineTo(x - h * .235, y - h * .14); c.fill(); c.fillRect(x - h * .1, y - h * .16, h * .075, h * .16); c.fillRect(x + h * .025, y - h * .16, h * .075, h * .16); return; }
  c.roundRect(x - h * .17, y - h * .66, h * .34, h * .4, h * .09); c.fill(); c.fillRect(x - h * .13, y - h * .32, h * .115, h * .32); c.fillRect(x + h * .015, y - h * .32, h * .115, h * .32);
}
