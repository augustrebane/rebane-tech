// Teema „Abi ja turvalisus“ ühised joonistusvõtted: lihtsad kujud, leek ja tume silt nime ning arvuga. Vajab lava.js abisid
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }, ovaal = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), n, 0, 7); c.fill(); },
  kuju = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, triip = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); }, nelik = (x, y, w, h, v) => { c.fillStyle = v; c.fillRect(x, y, w, h); };
const summa = L => L.reduce((a, b) => a + b, 0), suurt = t => t[0].toUpperCase() + t.slice(1);
/** Leek: alus on punktis (x, y), kõrgus h; t on aeg sekundites, 0 korral seisab paigal. */
function leek(x, y, h, t = 0, a = 1) {
  const w = h * .5, v = t ? Math.sin(t * 7 + x) * h * .05 : 0; h *= 1 + (t ? Math.sin(t * 9 + x * 1.7) * .05 : 0); c.globalAlpha = a;
  for (const [s, k] of [[1, '#e2491d'], [.72, '#ff8f32'], [.42, '#ffe08a']]) kuju(k, () => { const K = h * s, B = w * s; c.moveTo(x + v * s, y - K); c.bezierCurveTo(x + B * .25 + v * s, y - K * .72, x + B * .62, y - K * .5, x + B * .5, y - K * .2); c.bezierCurveTo(x + B * .42, y + K * .02, x - B * .42, y + K * .02, x - B * .5, y - K * .2); c.bezierCurveTo(x - B * .62, y - K * .46, x - B * .2, y - K * .5, x + v * s, y - K); c.closePath(); });
  c.globalAlpha = 1;
}
/** Nimi ja arv tumedas kastis punkti kohal (`all`: punkti all). Jääb vaba ala sisse; kaardil võtab ka koha kinni, et teised sildid alla ei jääks. Annab kasti nurgad. */
function arvusilt(nimi, arv, x, y, { all, k = MOB() ? 13 : 18, vahe = MOB() ? 7 : 11 } = {}) {
  const r = vaba(), kaart = typeof PIND !== 'undefined'; if (kaart && SUUM.z > 1 && (x < vasakult() || x > W || y < 0 || y > H)) return; let a, w; do { a = laius(nimi + ' ', k, 800); w = a + laius(arv, k, 800) + k * 1.3; } while (w > r.w && --k > 9);
  const h = k * 1.75, X = piir(r.x, r.x + r.w - w, x - w / 2), Y = all ? Math.min(r.y + r.h - h, y + vahe) : Math.max(r.y, y - h - vahe); kast(X, Y, w, h, h / 2, 'rgba(11,15,45,.9)'); c.lineWidth = 1.4; c.strokeStyle = '#ff9a5c'; c.stroke();
  silt(nimi, X + k * .65, Y + h * .68, { k, p: 800, j: 'left', l: 0 }); silt(arv, X + k * .65 + a, Y + h * .68, { k, p: 800, j: 'left', l: 0, v: '#ffc79c' }); const K = [X, Y, X + w, Y + h]; if (kaart) KATE.push(K); return K;
}
/** Oma mõõtudega pilt (w × h) vaba ala keskele; `f` joonistab pildi enda ühikutes. Annab pildi vasaku ülemise nurga ja suurenduse. */
function stseen(w, h, f) { const r = vaba(), s = Math.min(r.w / w, r.h / h), x = r.x + (r.w - w * s) / 2, y = r.y + (r.h - h * s) / 2; c.save(); c.translate(x, y); c.scale(s, s); f(s); c.restore(); return [x, y, s]; }
/** Suuremate linnade nimed kaardil: riigi koordinaadid. */
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Narva', 736200, 6587600], ['Kuressaare', 411200, 6457900], ['Viljandi', 593600, 6471000], ['Rakvere', 634500, 6581100], ['Võru', 678300, 6416100]];
/** Linnade nimed seal, kus neile ruumi jääb. Valitud koha enda nimi on juba tema sildil, seda teist korda ei kirjuta. */
const linnad = (valitud = '') => { if (SUUM.z < 2) for (const [n, a, b] of LINNAD.slice(0, MOB() ? 5 : 8)) { if (n === valitud.replace(/ (vald|linn)$/, '')) continue; const [x, y] = lestis(a, b), k = MOB() ? 12 : W > 1500 ? 18 : 15; if (x < vasakult() || x > W) continue; if (pisisilt(n, servas(x, laius(n, k) / 2 + 5), y - 6, { k, s: '#0b0f2d' })) ketas(x, y, 2.4, '#fff'); } };
