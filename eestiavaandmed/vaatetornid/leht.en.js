// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vaatetornid: RMK tornid kõrvuti, madalamast kõrgemani. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py)
let T, KINNI, i, riba, L, VEERG = [0, 1]; const seis = {}, pea = { u: null, h: null };
const mt = v => `${nf(v, 1)}\u00a0m`, korruseid = h => Math.max(1, Math.round(h / 3)), umbes = q => q.n === 'Rauna' ? 'about ' : '';
function naita() {
  const q = T[i], k = korruseid(q.h); $('pealkiri').textContent = `${q.n} tower is ${umbes(q)}${mt(q.h)} tall`; $('alapealkiri').textContent = `${q.kus}. Here are ${T.length} State Forest (RMK) lookout towers side by side.`;
  sisuks(`${faktid([['As tall as a building with', `${k} ${jagu(k, 'floor', 'floors')}`], ['Is the tower closed?', KINNI.has(q.nr) ? 'Yes, says RMK' : 'No notice from RMK'], ['Top platform', q.p ? `${mt(q.p)} up` : 'RMK does not say'], ['At once, the tower can hold', q.mitu ? `up to ${q.mitu} people` : 'RMK does not say']])}${metsalink('vaade', [`${q.n} tower`, q.x, q.y, Math.round(q.p || q.h)].join('|'), 'How far can you see from there?')}
<h2>Tallest towers</h2>${tulbaread(T.map((t, j) => [t.h, t.n, mt(t.h), j]).slice(-10).reverse(), 'i', i)}<h2>Lowest towers</h2>${tulbaread(T.map((t, j) => [t.h, t.n, mt(t.h), j]).slice(0, 5), 'i', i, T.at(-1).h)}`);
  L?.nimi(`${T.length} lookout towers side by side. Selected: ${q.n} tower, height ${mt(q.h)}.`); L?.uuesti();
}
/** Torn: jalad, risttoed, platvorm ja katus. Metalltornil (`l`) on toed mõlemat pidi. */
function torn(x, b, h, w, v, l) {
  const t = w * .52, kb = Math.min(h * .2, w * .95), y = b - h + kb * 1.1, n = Math.max(1, Math.round((b - y) / w / .95)), q = j => { const u = j / n; return [(w + (t - w) * u) / 2, b + (y - b) * u]; }; c.strokeStyle = c.fillStyle = v;
  c.lineWidth = Math.max(1, w * .1); c.beginPath(); c.moveTo(x - w / 2, b); c.lineTo(x - t / 2, y); c.moveTo(x + w / 2, b); c.lineTo(x + t / 2, y); c.stroke();
  c.lineWidth = Math.max(.7, w * .055); c.beginPath(); for (let j = 0; j < n; j++) { const [a, d] = q(j), [e, f] = q(j + 1); c.moveTo(x - a, d); c.lineTo(x + e, f); if (l) { c.moveTo(x + a, d); c.lineTo(x - e, f); } c.moveTo(x - e, f); c.lineTo(x + e, f); } c.stroke();
  const z = t * 1.45; c.fillRect(x - z / 2, y - w * .06, z, Math.max(1, w * .12)); c.fillRect(x - z / 2, y - kb * .42, z, Math.max(.7, w * .06)); for (const u of [-.5, 0, .5]) c.fillRect(x + u * z - .5 - w * .02, y - kb * .72, 1 + w * .04, kb * .72);
  c.beginPath(); c.moveTo(x - z * .64, y - kb * .7); c.lineTo(x, y - kb * 1.1); c.lineTo(x + z * .64, y - kb * .7); c.closePath(); c.fill();
}
function joonista(t) {
  const m = MOB(), r = vaba(), n = T.length, b = r.y + r.h - (m ? 4 : 26), ulal = r.y + (m ? 34 : 64), s = (b - ulal) / T.at(-1).h, x0 = r.x + (m ? 26 : 56), d = (r.x + r.w - x0 - (m ? 4 : 18)) / n, mw = m ? 88 : 210; VEERG = [x0, d]; taevas(t, ['#0b0f2d', '#232356', '#51407a']);
  for (const h of [10, 20, 30]) { const y = b - h * s; c.strokeStyle = 'rgba(223,230,245,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(h === 30 ? r.x + mw + (m ? 36 : 80) : x0 - 4, y); c.lineTo(r.x + r.w, y); c.stroke(); }
  // Võrdluseks 20 meetri kõrgune mets ja inimene
  { const h = 20 * s, w = h * .6; for (let x = (m ? 0 : r.x - 34) + w * .45, j = 0; x < W + w; x += w, j++) kuusk(x, b, h * [1, .84, .94, .78][j % 4], '#1c2053'); } c.fillStyle = '#10163a'; c.fillRect(0, b - 1, W, H - b + 1);
  for (const h of [10, 20, 30]) silt(`${h} m`, r.x - (m ? 6 : 0), b - h * s + 4, { k: m ? 11.5 : 16, p: 600, v: '#c3cdea', j: 'left' });
  T.forEach((q, j) => { if (j !== i) torn(x0 + d * (j + .5), b, q.h * s, d * .74, METSSININE, q.l); }); const q = T[i], u = lahene(seis, 'u', i, .25), h = lahene(seis, 'h', q.h, .25), x = x0 + d * (u + .5), y = b - h * s; if (Math.abs(u - i) > .01 || Math.abs(h - q.h) > .02) L.uuesti();
  hele(x, y + 14, m ? 46 : 90, METSORANZ, .35); torn(x, b, h * s, m ? 24 : 46, METSORANZ, q.l); matkaja(r.x + (m ? 15 : 36), b, 1.75 * s); minikaart(r.x + (m ? 32 : 64), r.y + (m ? 2 : 10), mw, [[q.x, q.y]], '#3a4788');
  silt(mt(q.h), piir(r.x + mw + 40, r.x + r.w - (m ? 24 : 50), x), y - (m ? 9 : 16), { k: m ? 16 : 28, p: 800, v: '#ffd0a6' });
}
const mis = x => { const j = Math.floor((x - VEERG[0]) / VEERG[1]); return j >= 0 && j < T.length ? j : -1; };
metsaleht(async () => { const [D] = await Promise.all([metsaandmed('metsafaktid'), laeMaakonnad(), metsasuletud().then(S => { KINNI = S; })]); return D[0]; }, D => {
  T = D.tornid.map(([nr, n, h, p, l, x, y, kus, mitu]) => ({ nr, n, h, p, l, x, y, kus, mitu })).sort((a, b) => a.h - b.h); i = T.length - 1;
  L = lava(joonista, { elav: false, klops: x => { const j = mis(x); if (j >= 0) riba.sea(j); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX) >= 0));
  riba = ajariba({ min: 0, max: T.length - 1, v: i, nimi: 'Lookout tower', tekst: v => `${T[v].n}, ${mt(T[v].h)}`, silt: v => T[v].n, margid: [[0, 'Lowest'], [T.length - 1, 'Tallest']], muutus: v => { i = v; naita(); } }); naita();
}, { nupp: d => { if (d.i) riba.sea(+d.i); } });
