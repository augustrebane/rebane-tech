// Teema „Poes ja kodus“ ühised joonistusvõtted; vajab faile alus.js, lava.js, esemed.js ja tervis.js
/** Täidetud kujund: `tee` joonistab ääre. */
const laik = (v, tee) => { c.fillStyle = v; c.beginPath(); tee(); c.fill(); };
/** Ümarate otstega joon läbi punktide. */
const viiv = (v, w, ...P) => { c.strokeStyle = v; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
/** Pilt (ruut -1..1, alumine serv on y = 1) nii, et keskkoht on `cx`, alumine serv `y` ja pool laiust `s`. `n`: kalle. */
const ese = (f, cx, y, s, n = 0) => { if (s < .5) return; c.save(); c.translate(cx, y - s); if (n) c.rotate(n); c.scale(s, s); f(); c.restore(); };
/** Kahe reaga silt: nimi ja arv. `y` on ülemine serv, `k` arvu kirja kõrgus, `w` suurim laius. Annab sildi kõrguse. */
function hinnasilt(cx, y, nimi, arv, k, { on = false, w = 1e4, v = '#fff' } = {}) {
  const t = Math.min(1, (w - 8) / laius(nimi, k * .8, 600)), a = Math.min(1, (w - 8) / laius(arv, k, 800)), tw = Math.min(w, Math.max(laius(nimi, k * .8 * t, 600), laius(arv, k * a, 800)) + k * 1.1), h = k * 2.3;
  kast(cx - tw / 2, y, tw, h, 5, v); c.strokeStyle = on ? '#ff9a5c' : 'rgba(20,30,50,.25)'; c.lineWidth = on ? 3 : 1.5; c.beginPath(); c.roundRect(cx - tw / 2, y, tw, h, 5); c.stroke();
  silt(nimi, cx, y + k * .92, { k: k * .8 * t, p: 600, v: '#46506e', l: 0 }); silt(arv, cx, y + k * 1.98, { k: k * a, p: 800, v: '#1b2350', l: 0 }); return h;
}
/** Lava, kus saab esemeid puudutada: `kus(x, y)` annab eseme tunnuse või tühja, `vali(tunnus)` teeb valiku. */
function puutlava(joonista, kus, vali, valikud = {}) {
  const L = lava(joonista, { elav: false, ...valikud, klops: (x, y) => { const k = kus(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => { const q = L.C.getBoundingClientRect(); L.osutab(!!kus(e.clientX - q.left, e.clientY - q.top)); }); return L;
}
/** Kastide seast see, mille sees punkt on: [tunnus, x, y, w, h]. */
const kastis = (K, x, y) => K.find(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)?.[0];
/** Kui palju eset esile tõsta: 1, kui miski pole valitud või on valitud see; muutub pehmelt. Annab [tugevus, kas veel muutub]. */
const esileTosta = (O, k, valitud) => { const on = +(!valitud || valitud === k), h = lahene(O, k, on, .2); if (Math.abs(h - on) > .01) return [h, true]; O[k] = on; return [on, false]; };
// Kaupade ühised osad: leheke (koht, kalle, suurus) ja läige; arbuus ja mandariin on kahel lehel. Ruut -1..1, alumine serv on y = 1
const leheke = (x, y, n, s = .3) => { c.save(); c.translate(x, y); c.rotate(n); ovaal(0, 0, s, s * .42, '#6fb65a'); c.restore(); }, laige = (x, y, a, b) => ovaal(x, y, a, b, 'rgba(255,255,255,.38)');
const arbuus = () => { ovaal(0, .1, .96, .9, '#2f8f4e'); c.save(); c.beginPath(); c.ellipse(0, .1, .96, .9, 0, 0, 7); c.clip(); for (const x of [-.68, -.24, .2, .64]) { c.strokeStyle = '#1d6537'; c.lineWidth = .14; c.beginPath(); c.moveTo(x * .3, -.85); for (let i = 1; i < 8; i++) c.lineTo(x * (.3 + Math.sin(i / 8 * Math.PI) * .9) + (i % 2 ? .05 : -.05), -.85 + i * .24); c.stroke(); } c.restore(); laige(-.4, -.34, .2, .13); };
const mandariin = () => { ovaal(0, .16, .97, .82, '#f58a1f'); ovaal(.1, .26, .78, .62, '#ff9f36'); leheke(.3, -.68, -.3, .36); rk(-.05, -.78, .1, .18, .04, '#4f7a3c'); laige(-.46, -.14, .2, .13); for (const [x, y] of [[.3, .1], [.05, .5], [-.3, .4], [.55, .4]]) ovaal(x, y, .035, .035, '#e07a14'); };
