// Eurovisiooni finaali punktid Euroopa kaardil: kes andis Eestile ja kellele andis Eesti. Failid eurovisioon.json (tooriistad/avaandmed/kool.py) ja kaart.json (riikide piirid)
let MAAD, P, suund = 'to', nr = 0, riik = null, riba, L, D, JRK = []; const NAITA = {}, VARVIREAD = ['#2c3570', '#5a56b0', '#a86bbd', '#ef8a5c', '#ffd08a'];
const RIIK = { AL: 'Albaania', AM: 'Armeenia', AU: 'Austraalia', AT: 'Austria', AZ: 'Aserbaidžaan', BY: 'Valgevene', BE: 'Belgia', BA: 'Bosnia ja Hertsegoviina', BG: 'Bulgaaria', HR: 'Horvaatia', CY: 'Küpros', CZ: 'Tšehhi', DK: 'Taani', FI: 'Soome', FR: 'Prantsusmaa', GE: 'Gruusia', DE: 'Saksamaa', EL: 'Kreeka', HU: 'Ungari', IS: 'Island', IE: 'Iirimaa', IL: 'Iisrael', IT: 'Itaalia', LV: 'Läti', LT: 'Leedu', LU: 'Luksemburg', MK: 'Põhja-Makedoonia', MT: 'Malta', MD: 'Moldova', ME: 'Montenegro', NL: 'Holland', NO: 'Norra', PL: 'Poola', PT: 'Portugal', XX: 'Muu maailm', RO: 'Rumeenia', RU: 'Venemaa', SM: 'San Marino', RS: 'Serbia', SK: 'Slovakkia', SI: 'Sloveenia', ES: 'Hispaania', SE: 'Rootsi', CH: 'Šveits', TR: 'Türgi', UA: 'Ukraina', UK: 'Suurbritannia' };
const punkti = v => `${nf(v)} ${v === 1 ? 'punkt' : 'punkti'}`;
/** Punktid kokku riikide kaupa: `s` on suund, `A` aastad. */
const kokku = (s, A) => { const o = {}; for (const y of A) for (const [k, v] of Object.entries(P[s].get(y))) o[k] = (o[k] || 0) + v; return o; };
const aastad = (s = suund) => [...P[s].keys()];
function naita() {
  const A = aastad(), y = nr ? A[nr - 1] : 0, to = suund === 'to'; D = y ? P[suund].get(y) : kokku(suund, A); JRK = Object.entries(D).sort((a, b) => b[1] - a[1]);
  const mx = JRK[0][1], esi = JRK.filter(r => r[1] === mx).map(r => RIIK[r[0]]), mitu = esi.length > 1, kes = esi.length > 3 ? `${esi.length} riiki` : esi.length > 1 ? `${esi.slice(0, -1).join(', ')} ja ${esi.at(-1)}` : esi[0], arv = mitu ? `igaüks ${mx}` : nf(mx), su = JRK.reduce((s, r) => s + r[1], 0);
  $('pealkiri').textContent = to ? y ? `${y}. aastal ${mitu ? 'andsid' : 'andis'} Eestile kõige rohkem punkte ${kes}: ${arv}` : `Eestile on kõige rohkem punkte andnud ${kes}: ${arv}` : y ? `${y}. aastal ${mitu ? 'said' : 'sai'} Eestilt kõige rohkem punkte ${kes}: ${arv}` : `Eestilt on kõige rohkem punkte saanud ${kes}: ${arv}`;
  $('alapealkiri').textContent = to ? y ? `${y}. aasta finaalis sai Eesti kokku ${punkti(su)}.` : `Arvesse läksid kõik ${A.length} finaali, kus Eesti aastatel ${A[0]}–${A.at(-1)} laulis. Kokku sai Eesti ${punkti(su)}.` : y ? `Nii jagas Eesti punkte ${y}. aasta finaalis.` : `Arvesse läksid kõik ${A.length} finaali, kus Eesti aastatel ${A[0]}–${A.at(-1)} punkte andis, ka siis, kui Eesti ise finaalis ei laulnud.`;
  let siin = ''; if (riik) { const T = aastad('to'), B = aastad('by'), n = RIIK[riik]; siin = `<h2>${n} ja Eesti <small>${T.length} finaali, kus Eesti laulis</small></h2>${faktid([[`${n} andis Eestile`, punkti(kokku('to', T)[riik] || 0)], ['Eesti andis samades finaalides', punkti(kokku('by', T.filter(q => P.by.has(q)))[riik] || 0)]])}<h2>Kõik ${B.length} finaali, kus Eesti punkte jagas</h2>${faktid([[`${n} sai Eestilt`, punkti(kokku('by', B)[riik] || 0)]])}`}
  sisuks(`${valik('s', [['to', 'Eestile'], ['by', 'Eestilt']], suund, 'Kelle punktid')}${siin}<h2>${to ? 'Kes andis Eestile punkte?' : 'Kellele andis Eesti punkte?'} <small>${y ? `${y}. aasta finaalis` : 'Kõigis finaalides kokku'}</small></h2>${tulbaread(JRK.filter(([k], i) => i < (y ? 12 : 10) || k === 'AU').map(([k, v]) => [v, `<em style="--c:${aste(VARVIREAD, v / mx)}"></em>${RIIK[k]}`, nf(v), k]), 'k', riik)}<p class="mut">Vajuta riigile ja näed, kui palju punkte on Eesti ja see riik teineteisele andnud.</p>`);
  L?.nimi(`Euroopa kaart, riikide peal on punktid. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Liugur algab uuesti, sest Eesti pole igas finaalis laulnud: 0 on kõik aastad kokku. */
function liugur() {
  const A = aastad(), n = A.length, e = $('ajad'); e.replaceWith(e.cloneNode(false));
  riba = ajariba({ min: 0, max: n, v: nr, nimi: 'Aasta', tekst: v => v ? `${A[v - 1]}` : 'kõik aastad', margid: [[0, 'kõik'], ...[Math.round(n / 3), Math.round(n * 2 / 3), n].map(i => [i, `${A[i - 1]}`])], mangi: 1.1, muutus: v => { nr = v; naita(); } });
}
// Kaardi ühikud lõuendi punktideks
const V = {}, KAST = () => MOB() ? [-400, -790, 520, 20] : [-430, -800, 580, 30], X = x => V.x + x * V.s, Y = y => V.y + y * V.s; let RINGID = [];
function joonista(t) {
  const m = MOB(), r = vaba(), [a, b, p, q] = KAST(); taevas(t, ['#0b0f2d', '#141b4a', '#1c2358']); if (!MAAD || !D) return; V.s = Math.min(r.w / (p - a), r.h / (q - b)); V.x = r.x + r.w / 2 - (a + p) / 2 * V.s; V.y = r.y + r.h / 2 - (b + q) / 2 * V.s;
  const mx = JRK[0][1]; let liigub = false; for (const k of Object.keys(RIIK)) { const v = D[k] || 0; lahene(NAITA, k, v / mx, .16); if (Math.abs(NAITA[k] - v / mx) > .004) liigub = true; else NAITA[k] = v / mx; }
  c.save(); c.translate(V.x, V.y); c.scale(V.s, V.s); c.lineJoin = 'round'; for (const z of MAAD) { const v = NAITA[z.k] || 0; c.fillStyle = z.k === 'EE' ? '#fff' : v > .002 ? aste(VARVIREAD, .12 + .88 * v) : '#1d2555'; c.fill(z.tee); c.lineWidth = .8 / V.s; c.strokeStyle = '#0f1440'; c.stroke(z.tee); }
  const oma = MAAD.find(z => z.k === riik); if (oma) { c.lineWidth = (m ? 2 : 3) / V.s; c.strokeStyle = '#fff'; c.stroke(oma.tee); } c.restore();
  const ee = MAAD.find(z => z.k === 'EE'), R = [], vaba_ = (q, v = .5) => !R.some(k => q[0] < k[2] + v && q[2] > k[0] - v && q[1] < k[3] + v && q[3] > k[1] - v), ek = m ? 13 : 18, ex = X(ee.x) + (m ? 9 : 16), ey = Y(ee.y) - 3; hele(X(ee.x), Y(ee.y), m ? 20 : 36, '#ffffff', .5); silt('Eesti', ex, ey, { k: ek, p: 800, j: 'left' }); R.push([ex - 2, ey - ek * .8, ex + laius('Eesti', ek, 800), ey + 2]);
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
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a, K; try { [a, K] = await Promise.all([andmed('eurovisioon'), hangi('kaart.json')]); } catch (e) { return viga($('info'), e); }
  P = { to: new Map, by: new Map }; for (const [y, to, by] of a.read) { if (to) P.to.set(y, to); if (by) P.by.set(y, by); }
  MAAD = K.map(([k, x, y, R]) => { const K = R.map(q => { let u = 0, v = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([u += q[i], v += q[i + 1]]); return o; }), tee = new Path2D; for (const q of K) { q.forEach((p, i) => i ? tee.lineTo(...p) : tee.moveTo(...p)); tee.closePath(); } return { k, x, y, K, tee } });
  const sees = (K, x, y) => { let s = false; for (const q of K) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
  const mis = (x, y) => RINGID.find(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + 3)?.[3] || MAAD.find(z => RIIK[z.k] && sees(z.K, (x - V.x) / V.s, (y - V.y) / V.s))?.k, vali = k => { riik = k === riik ? null : k; naita(); };
  L = lava(joonista, { elav: false, suum: true, klops: (x, y) => { const k = mis(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY))); liugur(); naita();
  ajalugu.lisa.k = [() => riik, k => vali(k || riik)]; $('info').onclick = e => { const b = e.target.closest('[data-s], [data-k]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); const y = nr && aastad()[nr - 1]; suund = b.dataset.s; nr = y ? Math.max(0, aastad().indexOf(y) + 1) : 0; riba.peata(); liugur(); naita(); };
})();
