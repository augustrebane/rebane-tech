// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eurovisiooni finaali punktid Euroopa kaardil: kes andis Eestile ja kellele andis Eesti. Failid eurovisioon.json (tooriistad/avaandmed/kool.py) ja kaart.json (riikide piirid)
let MAAD, P, suund = 'to', nr = 0, riik = null, riba, L, D, JRK = []; const NAITA = {}, VARVIREAD = ['#2c3570', '#5a56b0', '#a86bbd', '#ef8a5c', '#ffd08a'];
const RIIK = { AL: 'Albania', AM: 'Armenia', AU: 'Australia', AT: 'Austria', AZ: 'Azerbaijan', BY: 'Belarus', BE: 'Belgium', BA: 'Bosnia and Herzegovina', BG: 'Bulgaria', HR: 'Croatia', CY: 'Cyprus', CZ: 'Czechia', DK: 'Denmark', FI: 'Finland', FR: 'France', GE: 'Georgia', DE: 'Germany', EL: 'Greece', HU: 'Hungary', IS: 'Iceland', IE: 'Ireland', IL: 'Israel', IT: 'Italy', LV: 'Latvia', LT: 'Lithuania', LU: 'Luxembourg', MK: 'North Macedonia', MT: 'Malta', MD: 'Moldova', ME: 'Montenegro', NL: 'Netherlands', NO: 'Norway', PL: 'Poland', PT: 'Portugal', XX: 'Rest of the World', RO: 'Romania', RU: 'Russia', SM: 'San Marino', RS: 'Serbia', SK: 'Slovakia', SI: 'Slovenia', ES: 'Spain', SE: 'Sweden', CH: 'Switzerland', TR: 'Türkiye', UA: 'Ukraine', UK: 'United Kingdom' };
const punkti = v => `${nf(v)} ${v === 1 ? 'point' : 'points'}`;
/** Punktid kokku riikide kaupa: `s` on suund, `A` aastad. */
const kokku = (s, A) => { const o = {}; for (const y of A) for (const [k, v] of Object.entries(P[s].get(y))) o[k] = (o[k] || 0) + v; return o; };
const aastad = (s = suund) => [...P[s].keys()];
function naita() {
  const A = aastad(), y = nr ? A[nr - 1] : 0, to = suund === 'to'; D = y ? P[suund].get(y) : kokku(suund, A); JRK = Object.entries(D).sort((a, b) => b[1] - a[1]);
  const mx = JRK[0][1], esi = JRK.filter(r => r[1] === mx).map(r => RIIK[r[0]].replace(/^(?=Neth|United|Rest)/, 'the ')), mitu = esi.length > 1, kes = esi.length > 3 ? `${esi.length} countries` : esi.length > 1 ? `${esi.slice(0, -1).join(', ')} and ${esi.at(-1)}` : esi[0], arv = mitu ? `${mx} each` : nf(mx), su = JRK.reduce((s, r) => s + r[1], 0);
  $('pealkiri').textContent = to ? y ? `In ${y}, Estonia got the most points from ${kes}: ${arv}` : `Estonia has received the most points from ${kes}: ${arv}` : y ? `In ${y}, Estonia gave the most points to ${kes}: ${arv}` : `Estonia has given the most points to ${kes}: ${arv}`;
  $('alapealkiri').textContent = to ? y ? `Estonia got ${punkti(su)} in total in the ${y} final.` : `All ${A.length} finals in which Estonia sang, ${A[0]}–${A.at(-1)}. Estonia got ${punkti(su)} in total.` : y ? `How Estonia shared out its points in the ${y} final.` : `All ${A.length} finals in which Estonia gave points, ${A[0]}–${A.at(-1)}, including those in which Estonia did not sing.`;
  let siin = ''; if (riik) { const T = aastad('to'), B = aastad('by'), n = RIIK[riik]; siin = `<h2>${n} and Estonia <small>The ${T.length} finals in which Estonia sang</small></h2>${faktid([[`${n} gave Estonia`, punkti(kokku('to', T)[riik] || 0)], ['Estonia gave in the same finals', punkti(kokku('by', T.filter(q => P.by.has(q)))[riik] || 0)]])}<h2>All ${B.length} finals in which Estonia gave points</h2>${faktid([[`${n} got from Estonia`, punkti(kokku('by', B)[riik] || 0)]])}`}
  sisuks(`${valik('s', [['to', 'To Estonia'], ['by', 'From Estonia']], suund, 'Whose points')}${siin}<h2>${to ? 'Who gave points to Estonia?' : 'Who did Estonia give points to?'} <small>${y ? `In the ${y} final` : 'All finals together'}</small></h2>${tulbaread(JRK.filter(([k], i) => i < (y ? 12 : 10) || k === 'AU').map(([k, v]) => [v, `<em style="--c:${aste(VARVIREAD, v / mx)}"></em>${RIIK[k]}`, nf(v), k]), 'k', riik)}<p class="mut">Tap a country to see how many points it and Estonia have given each other.</p>`);
  L?.nimi(`Map of Europe with points on the countries. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Liugur algab uuesti, sest Eesti pole igas finaalis laulnud: 0 on kõik aastad kokku. */
function liugur() {
  const A = aastad(), n = A.length, e = $('ajad'); e.replaceWith(e.cloneNode(false));
  riba = ajariba({ min: 0, max: n, v: nr, nimi: 'Year', tekst: v => v ? `${A[v - 1]}` : 'all years', margid: [[0, 'all'], ...[Math.round(n / 3), Math.round(n * 2 / 3), n].map(i => [i, `${A[i - 1]}`])], mangi: 1.1, muutus: v => { nr = v; naita(); } });
}
// Kaardi ühikud lõuendi punktideks
const V = {}, KAST = () => MOB() ? [-400, -790, 520, 20] : [-430, -800, 580, 30], X = x => V.x + x * V.s, Y = y => V.y + y * V.s; let RINGID = [];
function joonista(t) {
  const m = MOB(), r = vaba(), [a, b, p, q] = KAST(); taevas(t, ['#0b0f2d', '#141b4a', '#1c2358']); if (!MAAD || !D) return; V.s = Math.min(r.w / (p - a), r.h / (q - b)); V.x = r.x + r.w / 2 - (a + p) / 2 * V.s; V.y = r.y + r.h / 2 - (b + q) / 2 * V.s;
  const mx = JRK[0][1]; let liigub = false; for (const k of Object.keys(RIIK)) { const v = D[k] || 0; lahene(NAITA, k, v / mx, .16); if (Math.abs(NAITA[k] - v / mx) > .004) liigub = true; else NAITA[k] = v / mx; }
  c.save(); c.translate(V.x, V.y); c.scale(V.s, V.s); c.lineJoin = 'round'; for (const z of MAAD) { const v = NAITA[z.k] || 0; c.fillStyle = z.k === 'EE' ? '#fff' : v > .002 ? aste(VARVIREAD, .12 + .88 * v) : '#1d2555'; c.fill(z.tee); c.lineWidth = .8 / V.s; c.strokeStyle = '#0f1440'; c.stroke(z.tee); }
  const oma = MAAD.find(z => z.k === riik); if (oma) { c.lineWidth = (m ? 2 : 3) / V.s; c.strokeStyle = '#fff'; c.stroke(oma.tee); } c.restore();
  const ee = MAAD.find(z => z.k === 'EE'), R = [], vaba_ = (q, v = .5) => !R.some(k => q[0] < k[2] + v && q[2] > k[0] - v && q[1] < k[3] + v && q[3] > k[1] - v), ek = m ? 13 : 18, ex = X(ee.x) + (m ? 9 : 16), ey = Y(ee.y) - 3; hele(X(ee.x), Y(ee.y), m ? 20 : 36, '#ffffff', .5); silt('Estonia', ex, ey, { k: ek, p: 800, j: 'left' }); R.push([ex - 2, ey - ek * .8, ex + laius('Estonia', ek, 800), ey + 2]);
  // Punktid kuldsete märkidena riikide peal; kui kohta ei ole, nihkub märk natuke kõrvale
  const NIMED = []; RINGID = [];
  for (const [k, v] of [...JRK].sort((a, b) => (b[0] === riik) - (a[0] === riik) || b[1] - a[1])) {
    const z = MAAD.find(z => z.k === k); if (!z) continue; const x0 = X(z.x), y0 = Y(z.y), o = (m ? 9.5 : 12) + (m ? 3.5 : 12) * Math.sqrt(v / mx); if (x0 < (m ? 6 : leht.getBoundingClientRect().right + 22) || x0 > W - 6 || y0 < r.y - 8) continue;
    const w = [[0, 0], [0, .9], [0, -.9], [.9, .5], [-.9, .5], [1.3, 0], [-1.3, 0], [0, 1.6], [0, 2.1]].map(([i, j]) => [x0 + i * o - o, y0 + j * o - o, x0 + i * o + o, y0 + j * o + o]).find(q => vaba_(q)); if (!w) continue; R.push(w); const x = w[0] + o, y = w[1] + o; RINGID.push([x, y, o, k]);
    c.fillStyle = k === riik ? '#fff' : v > mx * .62 ? '#ffcf7a' : '#f3ead6'; c.beginPath(); c.arc(x, y, o, 0, 7); c.fill(); const kk = Math.max(11, o * (v > 99 ? .86 : 1.02)); silt(`${v}`, x, y + kk * .36, { k: kk, p: 800, v: '#2a1a3c', l: 0 }); if (k === riik || NIMED.length < (m ? 4 : 7)) NIMED.push([k, x, y + o]);
  }
  for (const [k, x, y] of NIMED) { const s = m ? 12 : 15, w = laius(RIIK[k], s) / 2 + 2, q = [x - w, y, x + w, y + s + 3]; if (vaba_(q, 0) && q[0] > (m ? 2 : leht.getBoundingClientRect().right + 18) && q[2] < W - 2) { R.push(q); silt(RIIK[k], x, y + s, { k: s, l: 3 }); } }
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, K; try { [a, K] = await Promise.all([andmed('eurovisioon'), hangi('kaart.json')]); } catch (e) { return viga($('info'), e); }
  P = { to: new Map, by: new Map }; for (const [y, to, by] of a.read) { if (to) P.to.set(y, to); if (by) P.by.set(y, by); }
  MAAD = K.map(([k, x, y, R]) => { const K = R.map(q => { let u = 0, v = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([u += q[i], v += q[i + 1]]); return o; }), tee = new Path2D; for (const q of K) { q.forEach((p, i) => i ? tee.lineTo(...p) : tee.moveTo(...p)); tee.closePath(); } return { k, x, y, K, tee } });
  const sees = (K, x, y) => { let s = false; for (const q of K) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
  const mis = (x, y) => RINGID.find(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + 3)?.[3] || MAAD.find(z => RIIK[z.k] && sees(z.K, (x - V.x) / V.s, (y - V.y) / V.s))?.k, vali = k => { riik = k === riik ? null : k; naita(); };
  L = lava(joonista, { elav: false, suum: true, klops: (x, y) => { const k = mis(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY))); liugur(); naita();
  ajalugu.lisa.k = [() => riik, k => vali(k || riik)]; $('info').onclick = e => { const b = e.target.closest('[data-s], [data-k]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); const y = nr && aastad()[nr - 1]; suund = b.dataset.s; nr = y ? Math.max(0, aastad().indexOf(y) + 1) : 0; riba.peata(); liugur(); naita(); };
})();
