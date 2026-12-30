// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Registreeritud vargused omavalitsuste kaupa. Fail vargus.json (tooriistad/avaandmed/turva.py): read [vald, elanikke, kokku, pood, ratas, kodu, tänav], arv -1 tähendab 1–4; aastad: viis rühma
let D, R, liik = 0, on, naide = true, mx, L; const nait = {}, SKAALA = ['#2c3673', '#5a4790', '#a8528f', '#ea7a5f', '#ffcf6b'];
/** Liik: [nupu tekst, pealkirjas, tabeli kohal, lauses, kaua lauses]. */
const LIIK = [['All', 'All thefts', '', ''], ['Shop or petrol station', 'Thefts from shops and petrol stations', 'from a shop or petrol station', 'Shops and petrol stations:'], ['Bicycle, moped', 'Bicycle and moped thefts', 'of a bicycle or moped', 'Bicycles and mopeds:'], ['Home, cellar, yard', 'Thefts from homes, cellars and yards', 'from a home, cellar or yard', 'Homes, cellars and yards:'], ['Street, car park, vehicle', 'Thefts from streets, car parks and vehicles', 'from a street, car park or vehicle', 'Streets, car parks and vehicles:']];
const arv = (i, l = liik) => R[i][2 + l], tuhandele = (i, l = liik) => arv(i, l) / R[i][1] * 1000, eesti = (a, l = liik) => l ? D.aastad[a][l - 1] : summa(D.aastad[a]), k1a = v => v.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), mitu = (n, a, b) => `${nf(n)} ${n === 1 ? a : b}`;
function naita() {
  mx = Math.max(...R.map((_, i) => arv(i) >= 5 ? tuhandele(i) : 0)); const y = D.kuni, A = D.aastad.length - 1, S = eesti(A, 0), v = eesti(A), n = R[on][0], k = arv(on), q = LIIK[liik], T = R.map((r, i) => [tuhandele(i), r[0], k1a(tuhandele(i)), i]).filter(t => arv(t[3]) >= 20).sort((a, b) => b[0] - a[0]).slice(0, 6)
  $('pealkiri').textContent = liik ? `${q[3]} ${Math.round(v / S * 100)}% of thefts` : `Most thefts are from shops and petrol stations: ${Math.round(eesti(A, 1) / S * 100)}%`;
  $('alapealkiri').textContent = `In ${y} the police heard about ${nf(S)} thefts${liik ? `, ${nf(v)} of them ${q[2]}` : ''}. ${naide ? 'For example, ' : ''}${n}: ${k < 5 ? k ? 'fewer than 5' : 'none' : `${mitu(k, 'theft', 'thefts')}, or ${k1a(tuhandele(on))} per 1,000 residents`}. The Estonian average is ${k1a(v / summa(R.map(r => r[1])) * 1000)}.${naide ? ' You can choose your own municipality on the map.' : ''}`;
  sisuks(`${valik('l', LIIK.map((q, i) => [i, q[0]]), liik, 'What was stolen or from where')}<label class="ametivalik">Choose a municipality, here or on the map<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><h2>What does the colour show?</h2><i class="varviriba" style="background:linear-gradient(90deg, ${SKAALA.join()})"></i><p class="otsad"><span>0</span><span>${k1a(mx)} thefts per 1,000 residents</span></p><p class="mut"><em style="--c:#1f2650"></em>Dark: fewer than 5 thefts, figure not shown.</p>
    <h2>The most per 1,000 residents, ${y}</h2>${tulbaread(T.map(([v, n, t, i]) => [v, `<em style="--c:${aste(SKAALA, Math.sqrt(v / mx))}"></em>${n}`, t, i]), 'k', on)}<p class="mut">Municipalities with at least 20 ${liik ? 'such ' : ''}thefts. On the map, those with at least 5 are coloured too.</p><h2>${q[1]} a year, all of Estonia</h2><div id="aastad"></div>`);
  aastagraaf($('aastad'), { algus: D.algus, V: D.aastad.map((_, a) => eesti(a)), nimi: `${q[1]} by year`, loe: v => mitu(v, 'theft', 'thefts') });
  L?.nimi(`Map of Estonia: the brighter the municipality, the more thefts per resident. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Varguse liigi pilt kaardi nurgas. */
function pilt(x, y, z) {
  const w = '#f3f6ff', o = '#ff9a5c'; c.save(); c.translate(x, y); c.scale(z / 100, z / 100); ketas(0, 0, 56, 'rgba(11,15,45,.72)');
  if (liik === 2) { for (const a of [-24, 24]) triip(w, 5, () => c.arc(a, 14, 17, 0, 7)); triip(o, 5, () => { c.moveTo(-24, 14); c.lineTo(-9, -12); c.lineTo(15, -12); c.lineTo(0, 14); c.closePath(); c.moveTo(24, 14); c.lineTo(13, -22); c.lineTo(22, -24); c.moveTo(0, 14); c.lineTo(-12, -20); c.moveTo(-19, -20); c.lineTo(-5, -20); }); }
  else if (liik === 3) { kuju(o, () => { c.moveTo(-36, -2); c.lineTo(0, -34); c.lineTo(36, -2); c.closePath(); }); kast(-26, -4, 52, 36, 3, w); kast(-8, 8, 16, 24, 2, '#6b4a8f'); ketas(4, 20, 2, w); }
  else if (liik === 4) { kuju(o, () => { c.moveTo(-24, -4); c.lineTo(-14, -22); c.lineTo(14, -22); c.lineTo(26, -4); c.closePath(); }); kast(-38, -6, 76, 22, 8, o); kuju('#1b2350', () => { c.moveTo(-17, -6); c.lineTo(-10, -17); c.lineTo(0, -17); c.lineTo(0, -6); c.closePath(); c.moveTo(4, -6); c.lineTo(4, -17); c.lineTo(11, -17); c.lineTo(19, -6); c.closePath(); }); for (const a of [-20, 20]) { ketas(a, 16, 9, '#0b0f2d'); ketas(a, 16, 5, w); } }
  else { kuju(liik ? o : w, () => { c.moveTo(-28, -14); c.lineTo(28, -14); c.lineTo(33, 34); c.lineTo(-33, 34); c.closePath(); }); triip(liik ? w : o, 5, () => { c.moveTo(-14, -6); c.lineTo(-14, -20); c.bezierCurveTo(-14, -42, 14, -42, 14, -20); c.lineTo(14, -6); }); if (!liik) { kast(-10, 8, 20, 16, 3, '#1b2350'); triip('#1b2350', 4, () => c.arc(0, 8, 6.5, Math.PI, 0)); } }
  c.restore();
}
function joonista() {
  joonistaPind(); if (!D || !VALD.length) return; const m = MOB(), v = VALD[on], r = vaba(), z = m ? 54 : 120;
  const N = VALD.map((_, i) => { const u = arv(i) < 5 ? 0 : Math.sqrt(tuhandele(i) / mx), n = lahene(nait, i, u, .14); if (Math.abs(n - u) > .004) L.uuesti(); return n; });
  vahele('vallad', N.map(n => n.toFixed(2)) + '|' + on + '|' + liik, () => { c.fillStyle = 'rgba(11,15,45,.4)'; c.fillRect(0, 0, W, H); kaardil(() => { VALD.forEach((v, i) => { c.fillStyle = arv(i) < 5 ? '#1f2650' : aste(SKAALA, N[i]); c.fill(v.tee); c.strokeStyle = 'rgba(11,15,45,.55)'; c.lineWidth = px(m ? .6 : 1); c.stroke(v.tee); }); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = px(2.4); c.stroke(v.tee); }); });
  const x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s; KATE = []; if (SUUM.z === 1) { pilt(r.x + z * .62, r.y + z * .6, z); KATE.push([r.x, r.y, r.x + z * 1.2, r.y + z * 1.2]); } hoia(on, x, y); arvusilt(v.n, arv(on) < 5 ? arv(on) ? 'fewer than 5' : '0' : k1a(tuhandele(on)), x, y - (m ? 4 : 8)); linnad(v.n); vallanimed(v.n);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('vargus'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad')); D = a; on = VALD.findIndex(v => v.n === 'Tartu linn');
  const sea = i => { on = i; naide = false; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const v = valdSiin(x, y); if (v) sea(VALD.indexOf(v)); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!valdSiin(e.clientX, e.clientY)); });
  $('info').onclick = e => { const b = e.target.closest('[data-l], [data-k]'); if (!b) return; if (b.dataset.k) return sea(+b.dataset.k); liik = +b.dataset.l; naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); }); naita(); laePind(() => L.uuesti());
})();
