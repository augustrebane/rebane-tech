// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sada autot kiiruse järgi kuues maantee loenduris. Fail kiirus.json (tooriistad/avaandmed/liiklus.py): igal tunnil sõidukite arv kiiruste kaupa
let D, asub, h = 12, riba, L, N = [];
// [nimi, millised faili veerud kokku liidame, värv, keskmine kiirus pildil]
const READ = [['up to 89', 0, 6, '#7fa0ff', 70], ['90–99', 6, 7, '#8fd0f0', 95], ['100–109', 7, 8, '#c9e6d8', 105], ['110–119', 8, 9, '#ffe0a0', 115], ['120–129', 9, 10, '#ff9a5c', 125], ['130+', 10, 11, '#ff5f57', 138]];
const KUS = { 'Kose-Risti': 'Kose-Risti', Aruvalla: 'Aruvalla', Viitna: 'Viitna', Kanama: 'Kanama', Pikknurme: 'Pikknurme', 'Kärevere': 'Kärevere', Are: 'Are' }, TEE = { 1: 'Tallinn–Narva', 2: 'Tallinn–Tartu', 4: 'Tallinn–Pärnu' };
const kell = t => `${t}:00–\u2060${t + 1}:00`, pros = v => `${komaga(v)}%`, jaam = () => D.read.find(r => r[0] === asub), TUNNID = Array.from({ length: 24 }, (_, t) => kell(t));
/** Osakaalud protsentides kuues kiiruse rühmas: tunnil `t` või terve ööpäeva kohta. */
const osad = (r, t) => { const V = t === undefined ? r[4][0].map((_, i) => r[4].reduce((s, q) => s + q[i], 0)) : r[4][t], k = V.reduce((a, b) => a + b, 0) || 1; return READ.map(q => V.slice(q[1], q[2]).reduce((a, b) => a + b, 0) / k * 100); }, kiired = r => r[4] + r[5];
function naita() {
  const r = jaam(), T = TUNNID.map((_, t) => kiired(osad(r, t))), mt = T.indexOf(Math.max(...T)); N = sajaks(osad(r, h)); const u = N[4] + N[5];
  $('pealkiri').textContent = u ? `${u} in 100 cars drove at 120 km/h or faster` : 'Fewer than 1 in 100 cars drove at 120 km/h or faster'; $('alapealkiri').textContent = `${KUS[asub]}, ${kell(h)}. This counter is at kilometre ${r[2]} of the ${TEE[r[1]]} road.`;
  sisuks(`${valik('k', D.read.map(q => [q[0], q[0]]), asub, 'Place on the road')}${asub === 'Kose-Risti' ? '<p>In summer the limit on this stretch is 120 km/h in daylight and good road conditions, so some of these cars were not speeding.</p>' : ''}<h2>When do people drive fastest? <small>How many cars in 100 drove at 120 km/h or faster</small></h2><div id="tunnid"></div><p class="mut">Highest at ${kell(mt)}: ${pros(T[mt])}.</p><h2>Where do people drive fastest? <small>How many cars in 100 drove at 120 km/h or faster, all day</small></h2>${tulbaread(D.read.map(q => [kiired(osad(q)), q[0], pros(kiired(osad(q))), q[0]]).sort((a, b) => b[0] - a[0]), 'k', asub)}`);
  aastagraaf($('tunnid'), { V: T, sildid: TUNNID, esile: h, nimi: 'Share driving at 120 km/h or faster, each hour', loe: pros, vali: t => riba.sea(t) }); L?.nimi(`A hundred cars in six lanes by speed. ${asub}, ${kell(h)}: ${u} in 100 cars drove at 120 km/h or faster.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070a22', '#10163c', '#1a1f4a']); if (!D) return; const n = READ.length, hh = r.h / n, x0 = r.x + (m ? 0 : 10), lw = m ? 88 : 150, x1 = r.x + r.w + (m ? 10 : 24), aeg = rahulik.matches ? 1.7 : t / 1000; c.fillStyle = '#0d1230'; c.fillRect(m ? 0 : r.x - 20, r.y - 6, W, r.h + 12);
  for (let i = 0; i < n; i++) {
    const y = r.y + hh * i, yy = y + hh / 2, k = N[i], [nimi, , , v, kiirus] = READ[i]; if (i) { c.strokeStyle = 'rgba(223,230,245,.28)'; c.lineWidth = m ? 1 : 2; c.setLineDash(m ? [10, 12] : [26, 26]); c.beginPath(); c.moveTo(x0 + lw, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); }
    // Autod sõidavad oma reas kuni kolmes jutis; kiirem rida liigub ka pildil kiiremini
    const sp = x1 - x0 - lw, rd = Math.max(1, Math.ceil(k / 10)), pk = kiirus / 138 * (m ? 30 : 74); c.save(); c.beginPath(); c.rect(x0 + lw, y, W, hh); c.clip(); c.lineCap = 'round';
    for (let a = 0; a < k; a++) { const ru = a % rd, kr = Math.ceil((k - ru) / rd), ko = Math.floor(a / rd), liik = ((ko + .5 + ru * .37) / kr + (ko * 7 + ru * 3) % 5 * .05 / kr + aeg * kiirus / 138 * (m ? .16 : .11)) % 1, x = x0 + lw + liik * (sp + pk * 1.3), yq = yy + (ru - (rd - 1) / 2) * hh * .78 / rd, lj = Math.min(m ? 2.6 : 5.5, hh * .5 / rd), G = c.createLinearGradient(x - pk, 0, x, 0); G.addColorStop(0, v + '00'); G.addColorStop(1, v); c.strokeStyle = G; c.lineWidth = lj; c.beginPath(); c.moveTo(x - pk, yq); c.lineTo(x, yq); c.stroke(); hele(x, yq, lj * 3.4, v, .7); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, yq, lj * .72, 0, 7); c.fill(); }
    c.restore(); const autosid = k === 1 ? '1 car' : k ? `${k} cars` : 'fewer than 1', s = '#0d1230'; if (hh < 34) silt(`${nimi}: ${k}`, x0 + 4, yy + 4, { k: 12, j: 'left', v, s, l: 3 }); else { silt(nimi, x0 + 4, yy - (m ? 1 : 4), { k: m ? 14 : 22, p: 800, j: 'left', v, s }); silt(autosid, x0 + 4, yy + (m ? 15 : 20), { k: m ? 12 : 16, p: 600, j: 'left', v: '#dfe6fb', s, l: 3 }); }
  }
  if (!m && hh > 90) silt('Speed, km/h', x0 + 4, r.y + 20, { k: 15, p: 600, j: 'left', v: '#aeb9de', s: '#0d1230' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('kiirus'); } catch (e) { return viga($('info'), e); }
  a.read = a.read.filter(r => KUS[r[0]]); D = a; asub = a.read[0][0]; $('aeg').textContent = `${kp(`${a.aasta}-01-01`)}–${kp(a.kuni)}`; naita(); L = lava(joonista);
  riba = ajariba({ min: 0, max: 23, v: h, nimi: 'Time', tekst: kell, margid: [[0, '0:00'], [6, '6:00'], [12, '12:00'], [18, '18:00'], [23, '23:00']].filter(r => innerWidth > 359 || r[0] % 12 !== 6), mangi: 1.6, muutus: v => { h = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { asub = b.dataset.k; naita(); } };
})();
