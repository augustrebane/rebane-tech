// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Talud: põllud õhust. Iga lapp on viiskümmend tootjat ja lapi suurus näitab nende keskmist maad; paigutus on juhuslik, see ei ole kaart
const SUURUS = [['5–9 hectares', '#7fb8a6'], ['10–19 hectares', '#5f9fb0'], ['20–49 hectares', '#6f8fd0'], ['50–99 hectares', '#9a86cf'], ['At least 100 hectares', '#e3a24e']];
let T, AA, L, riba, nr, ryhm = 4, LAPID = [];      // T[aasta] = [[tootjaid, hektareid] suuruste kaupa, [tootjaid kokku, hektareid kokku]]
const summa = (Q, i) => Q.reduce((s, r) => s + r[i], 0);
function naita() {
  const y = AA[nr], [Q, K] = T[y], [n, ha] = Q[ryhm], y0 = AA[0], sajast = Math.round(Q[4][1] / K[1] * 100), kokku = nf(summa(Q, 0));
  $('pealkiri').textContent = `Large producers ${nr < AA.length - 1 ? 'held' : 'hold'} ${sajast}% of the farmland`;
  $('alapealkiri').textContent = `A large producer is a farm or company with at least 100 hectares. In ${y} there were ${nf(Q[4][0])} of them.`;
  sisuks(`<h2>How much land do producers have? <small>Number of producers in ${y}</small></h2>${tulbaread(SUURUS.map(([t], i) => [Q[i][0], t, nf(Q[i][0]), i]), 'g', ryhm)}<h2>Producers with ${SUURUS[ryhm][0].toLowerCase()} <small>In ${y}</small></h2>${faktid([['Farmland', `${nf(ha)} ha`], ['Share of all farmland', `${Math.round(ha / K[1] * 100)}%`]])}<h2>How much land does one producer have? <small>Average for producers with at least 5 hectares</small></h2>${faktid(AA.map(a => [a, `${Math.round(summa(T[a][0], 1) / summa(T[a][0], 0))} ha`]))}<p class="mut">In ${y}, producers with at least 5 hectares numbered ${nr ? `${kokku}, compared with ${nf(summa(T[y0][0], 0))} in ${y0}` : kokku}.</p>`);
  L?.nimi(`Fields from the air, ${y}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Lapid ---- */
const juhus = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/** Lapid segamini: [pindala, suuruse number, juhuarv]. Suurte tootjate maad erinevad rohkem, seepärast on ka nende lapid erinevamad. */
function lapid(y) {
  const u = juhus(4711), P = []; T[y][0].forEach(([n, h], k) => { const A = Array.from({ length: Math.round(n / 50) }, () => Math.exp((u() + u() + u() - 1.5) * [.5, .5, .8, .5, 1.5][k])), s = A.reduce((a, b) => a + b, 0); for (const a of A) P.push([a / s * h / 50, k, u()]); });
  for (let i = P.length - 1; i > 0; i--) { const j = u() * (i + 1) | 0; [P[i], P[j]] = [P[j], P[i]]; } return P;
}
/** Jagab ristküliku lappideks nii, et igaühe pindala on õige. */
function jaota(P, x, y, w, h, O = []) {
  if (P.length === 1) { O.push([x, y, w, h, P[0]]); return O; } const S = P.reduce((a, b) => a + b[0], 0); let s = 0, i = 0; while (i < P.length - 1 && s + P[i][0] / 2 < S / 2) s += P[i++][0]; if (!i) s = P[i++][0]; const u = s / S;
  if (w > h) { jaota(P.slice(0, i), x, y, w * u, h, O); jaota(P.slice(i), x + w * u, y, w * (1 - u), h, O); } else { jaota(P.slice(0, i), x, y, w, h * u, O); jaota(P.slice(i), x, y + h * u, w, h * (1 - u), O); } return O;
}
let lapiVoti = '', taust;
function laoLapid(y, x0, y0, w, h) {
  const suhe = w / h, voti = [y, x0, y0, w, h].map(v => Math.round(v)).join(); if (voti === lapiVoti) return; lapiVoti = voti;
  // Pehmelt kõverad piirid: servad jäävad paigale, keskel on nihe suurem
  const koht = (u, v) => { const a = Math.sin(Math.PI * u) * Math.sin(Math.PI * v); return [x0 + w * (u + a * (.03 * Math.sin(v * 7.3 + 1) + .016 * Math.sin(u * 9 + v * 4))), y0 + h * (v + a * (.035 * Math.sin(u * 6.1 + 2) + .018 * Math.sin(v * 8 - u * 5)))]; };
  LAPID = jaota(lapid(y), 0, 0, suhe, 1).map(([x, b, e, f, [, k, s]]) => {
    const p = new Path2D(), a = x / suhe, d = e / suhe, S = [...[0, 1, 2, 3, 4, 5].map(i => koht(a + d * i / 6, b)), ...[0, 1, 2, 3, 4, 5].map(i => koht(a + d, b + f * i / 6)), ...[0, 1, 2, 3, 4, 5].map(i => koht(a + d * (1 - i / 6), b + f)), ...[0, 1, 2, 3, 4, 5].map(i => koht(a, b + f * (1 - i / 6)))];
    S.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); return { p, k, s, kesk: koht(a + d / 2, b + f / 2), maja: koht(a + d * (.25 + .5 * s), b + f * (.3 + .4 * (s * 7 % 1))), w: d * w, h: f * h };
  });
}
/* ---- Joonis ---- */
function talumaja(x, y, e, puuga) {
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(10,20,30,.35)'; c.fillRect(-e * 1.1, e * .9, e * 2.6, e * .35); c.fillStyle = '#fbf0dc'; c.fillRect(-e, -e * .2, e * 2, e * 1.2); c.fillStyle = '#9c3f30'; c.beginPath(); c.moveTo(-e * 1.35, -e * .1); c.lineTo(0, -e * 1.35); c.lineTo(e * 1.35, -e * .1); c.fill(); c.fillStyle = '#ffb84d'; c.fillRect(-e * .3, e * .15, e * .6, e * .55);
  if (puuga) { c.fillStyle = '#5a3a28'; c.fillRect(e * 2.05, e * .7, e * .3, e * .45); c.fillStyle = '#1d5a41'; c.beginPath(); c.arc(e * 2.2, 0, e * .95, 0, 7); c.fill(); } c.restore();
}
function pollud(m, x0, y0, w, h) {
  c.fillStyle = '#0d1a2c'; c.fillRect(x0, y0, w, h);
  for (const o of LAPID) {
    const on = o.k === ryhm, v = SUURUS[o.k][1], n = o.s * 97 % 4 | 0, z = Math.min(o.w, o.h);
    c.fillStyle = on ? o.k < 4 ? segu(v, '#ffffff', .12 + .25 * o.s) : segu(v, ['#f2cf86', '#c9762f', '#b79a55', '#e8b35e'][n], .62) : ryhm === 4 ? segu(segu(v, '#16304a', .52), o.s > .5 ? '#2f5a4a' : '#2a2f5e', .5 * o.s) : ['#1b2350', '#212a5c', '#1a2b52', '#262a5f'][n]; c.fill(o.p);
    if (z > 9) { c.save(); c.clip(o.p); c.translate(...o.kesk); c.rotate(o.s * 3.1); c.strokeStyle = on ? 'rgba(90,40,10,.17)' : 'rgba(5,10,30,.2)'; c.lineWidth = z > 40 ? 2.2 : 1.2; const S = Math.hypot(o.w, o.h), d = z > 40 ? 9 : 5; c.beginPath(); for (let a = -S; a < S; a += d) { c.moveTo(-S, a); c.lineTo(S, a); } c.stroke(); c.restore(); }
    c.strokeStyle = '#0c1c26'; c.lineWidth = m ? 1.1 : 2.2; c.stroke(o.p); if (z > (m ? 9 : 14)) talumaja(...o.maja, m ? Math.min(3.4, 1.7 + z * .016) : Math.min(8, 2.6 + z * .03), z > (m ? 26 : 46));
  }
}
function joonista(t) {
  const m = MOB(), r = vaba(), y = AA[nr], x0 = m ? 0 : leht.getBoundingClientRect().right - 40, y0 = m ? r.y - 4 : 0, w = W - x0, h = m ? r.y + r.h + 40 - y0 : H, D2 = c.canvas.width / W; laoLapid(y, x0, y0, w, h); c.fillStyle = '#0d1430'; c.fillRect(0, 0, W, H);
  const voti = [lapiVoti, ryhm, D2, W, H].join(); if (taust?.voti !== voti) { taust ??= document.createElement('canvas'); taust.voti = voti; taust.width = c.canvas.width; taust.height = c.canvas.height; const vana = c; c = taust.getContext('2d'); c.setTransform(D2, 0, 0, D2, 0, 0); pollud(m, x0, y0, w, h); c = vana; } c.drawImage(taust, 0, 0, W, H);
  if (t) LAPID.forEach((o, i) => { if (i % 3 === 0 && Math.min(o.w, o.h) > (m ? 9 : 14)) hele(...o.maja, m ? 7 : 17, '#ffd98a', .17 + .13 * Math.sin(t / 770 + i)); });      // tuled talude akendes
  silt(y, m ? W - 14 : W - 30, m ? y0 + 30 : 64, { k: m ? 24 : 48, p: 800, j: 'right', s: '#0d1a2c', l: m ? 5 : 8 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('talud'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read.map(([y, Q, K]) => [y, [Q, K]])); AA = a.read.map(r => r[0]); nr = AA.length - 1; const mis = (x, y) => { const D2 = c.canvas.width / W; return LAPID.find(o => c.isPointInPath(o.p, x * D2, y * D2))?.k; }, sea = k => { ryhm = k; naita(); };
  L = lava(joonista, { klops: (x, y) => { const k = mis(x, y); if (k >= 0) sea(k); } }); L.osutab(true); riba = ajariba({ min: 0, max: nr, v: nr, nimi: 'Year', tekst: v => `${AA[v]}`, margid: AA.map((y, i) => [i, `${y}`]), mangi: .7, muutus: v => { nr = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) sea(+b.dataset.g); };
})();
