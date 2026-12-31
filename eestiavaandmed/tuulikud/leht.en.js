// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Suured tuulikud Eesti kaardil, lähemalt ja kõrgust võrreldes. Fail tuulikud.json (tooriistad/avaandmed/energia.py): [park, keskkoht x, y, võimsus MW, kõrgeim, madalaim, [tuulikute kaugused keskkohast], [lähedal olevad külad]], kohad 10 m täpsusega
let R, D, V, L, on = 0, vaade = 'eesti'; const n_ = r => r[6].length / 2;
const PARK = { sopi: 'Sopi-Tootsi', virtsu: 'Virtsu and Esivere', paldiski: 'Paldiski and Pakri', aulepa: 'Aulepa and Vanaküla', narva: 'Narva ash field', viru: 'Viru-Nigula and Aseri', aidu: 'Aidu', purtse: 'Purtse', saarde: 'Saarde', salme: 'Salme', tamba: 'Tamba and Mäli', nasva: 'Nasva', ojakyla: 'Ojaküla', sikassaare: 'Sikassaare', saare: 'Sääre', aburi: 'Aburi' };
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Viljandi', 593600, 6471000], ['Võru', 678300, 6416100]], TORN = 314, KIRIK = 124;
function naita() {
  const q = R[on], M = R.reduce((a, b) => b[4] > a[4] ? b : a), kokku = R.reduce((s, r) => s + n_(r), 0), [y, elekter, , , , , tuul] = V;
  $('pealkiri').textContent = `Estonia has ${kokku} large wind turbines`; $('alapealkiri').textContent = `The tallest are at ${PARK[M[0]]}: the blade tips reach ${M[4]} metres. The Tallinn TV Tower is ${TORN} metres tall.`;
  sisuks(`${valik('vaade', [['eesti', 'All of Estonia'], ['lahi', 'Close-up'], ['korgus', 'How tall?']], vaade, 'View', true)}<h2>${PARK[q[0]]} <small>${n_(q) > 1 ? 'Wind farm' : 'Single turbine'}</small></h2>${faktid([['Turbines', n_(q)], ['Height to the blade tip', `${q[5] < q[4] ? `${q[5]}–` : ''}${q[4]} m`], ['Total power', q[3] ? `${k1(q[3])} MW` : 'not known']])}<h2>All wind farms <small>Number of turbines</small></h2>${tulbaread(R.map((r, i) => [n_(r), PARK[r[0]], n_(r), i]), 'k', on)}<h2>All large turbines together</h2>${faktid([['Power', `${nf(D.mw)} MW`], [`Electricity in ${y}`, `${nf(tuul)} GWh`], ['Share of electricity generated in Estonia', `${Math.round(tuul / elekter * 100)}%`]])}<p class="mut">Data as of ${kp(D.kuni)}; the heights are approximate.</p>`);
  if (vaade === 'lahi') { const w = Math.max(340, ...q[6].map(v => Math.abs(v) * 1.25 + 80)) * 10, h = w * .72, x = q[1] * 10, y = q[2] * 10; sihi([...LEST.ll(x - w, y - h), ...LEST.ll(x + w, y + h * (MOB() ? 1.4 : 1))]); } else sihi();
  L?.nimi(`${vaade === 'korgus' ? 'Wind turbines next to St Olaf’s Church and the Tallinn TV Tower' : 'Map of Estonia with the large wind turbines'}. ${$('pealkiri').textContent}. ${PARK[q[0]]}: ${n_(q)}.`); L?.uuesti();
}
/** Üks park lähedalt: iga tuulik on omal kohal, suurus ei ole kaardi mõõdus. */
function lahedalt(r, T) {
  const q = R[on], m = r.m, z = piir(34, m ? 58 : 92, kilomeeter() * q[4] * .0026) * Math.min(1.6, SUUM.z ** .5), P = []; for (let i = 0; i < q[6].length; i += 2) P.push(lestis((q[1] + q[6][i]) * 10, (q[2] + q[6][i + 1]) * 10));
  KATE = P.map(([x, y]) => [x - z * .2, y - z, x + z * .2, y + 3]); const t = `${PARK[q[0]]}: ${n_(q) === 1 ? '1 turbine' : `${n_(q)} turbines`}`, k = m ? 17 : 24; mahub(r.cx, r.y + (m ? 18 : 30), laius(t, k, 800), k);
  for (const [n, x, y] of [...q[7]].sort((a, b) => Math.hypot(a[1] - q[1], a[2] - q[2]) - Math.hypot(b[1] - q[1], b[2] - q[2]))) { const [a, b] = lestis(x * 10, y * 10), s = m ? 12 : 14; if (b > r.y + 30 && b < H - 8 && pisisilt(n, a, b - 7, { k: s, p: 600, v: '#c3cdea', s: '#0b0f2d' })) ketas(a, b, 2, '#c3cdea'); }
  P.map((p, i) => [...p, i]).sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => { ell(x, y, z * .12, z * .035, 'rgba(0,0,0,.4)'); tuulik(x, y, z, T * 1.1 + i * .7); }); silt(t, r.cx, r.y + (m ? 18 : 30), { k, p: 800, s: '#0b0f2d' });
}
function kaart(r, T) {
  const m = r.m, z_ = Math.min(1.7, SUUM.z ** .4), P = R.map((q, i) => { const [x, y] = lestis(q[1] * 10, q[2] * 10); return { q, i, x, y, z: ((m ? 13 : 20) + Math.sqrt(q[3] || 1) * (m ? 1.6 : 3.1)) * z_ }; }).sort((a, b) => a.y - b.y), S = P.find(p => p.i === on), k = m ? 14 : 18, t = `${PARK[S.q[0]]}: ${n_(S.q)}`, w = laius(t, k, 800) / 2 + 6, x = servas(S.x, w);
  hoia(on, S.x, S.y); for (const p of P) { const e = p === S; hele(p.x, p.y - p.z * .5, p.z * (e ? 1.1 : .75), e ? '#ff9a5c' : '#7cc8ff', e ? .6 : .28); tuulik(p.x, p.y, p.z, T * (1.4 - p.z / 140) + p.i, e ? '#ffb98a' : '#eef4ff', 1.5); }
  KATE = [...P.map(p => [p.x - p.z * .3, p.y - p.z, p.x + p.z * .3, p.y + 2]), [x - w, S.y + 3, x + w, S.y + k + 8]]; silt(t, x, S.y + k + 3, { k, p: 800, v: '#ffb98a', s: '#0b0f2d' });
  if (!m) for (const p of P) if (p !== S && n_(p.q) > 8) pisisilt(n_(p.q), p.x, p.y + 17, { k: 13, v: '#bfe2ff', s: '#0b0f2d' });
  if (SUUM.z < 2) for (const [n, a, b] of LINNAD) { const [x, y] = lestis(a, b), s = m ? 12 : 15; if (pisisilt(n, servas(x, laius(n, s) / 2 + 5), y - 8, { k: s, p: 600, v: '#c3cdea', s: '#0b0f2d' })) ketas(x, y, 2.4, '#c3cdea'); } vallanimed('');
}
/** Tuulikud, kirik ja teletorn ühes mõõdus kõrvuti. */
function korvuti(r, T) {
  const m = r.m, y0 = r.b - (m ? 40 : 58), S = R[on], K = ['virtsu', 'aidu', 'sopi'].map(k => R.find(q => q[0] === k)); if (!K.includes(S)) K.splice(1, 1, S); K.sort((a, b) => a[4] - b[4]);
  const O = [['kirik', r.w < 340 ? 'St Olaf’s' : 'St Olaf’s Church', KIRIK, 72], ...K.map(q => ['tuulik', PARK[q[0]], q[4], Math.max(56, q[4] * .56), q]), ['torn', 'TV Tower', TORN, 60]], vas = m ? 34 : 52, lai_ = O.reduce((s, q) => s + q[3], 0), s = Math.min((y0 - r.y - (m ? 6 : 10)) / 330, (r.w - vas) / lai_), samm = (r.w - vas) / lai_; let xk = r.x + vas;
  kunkad(y0 + 2, 2, 130, .5, '#16213f'); for (const h of [100, 200, 300]) { c.setLineDash([2, 6]); jooneks('rgba(255,255,255,.22)', 1, () => { c.moveTo(r.x, y0 - h * s); c.lineTo(r.x + r.w, y0 - h * s); }); c.setLineDash([]); silt(`${h} m`, r.x + 2, y0 - h * s - 5, { k: m ? 12 : 13, p: 600, j: 'left', v: '#dfe6f5' }); }
  O.forEach(([l, n, h, wd, q], i) => {
    const w = wd * samm, x = xk + w / 2, z = h * s, e = q === S && q, v = e ? '#ffb98a' : '#fff'; xk += w;
    if (l === 'tuulik') tuulik(x, y0, z, T * .9 + i, e ? '#ffb98a' : '#f4f7ff');
    else if (l === 'kirik') {
      c.fillStyle = '#aeb6d6'; c.fillRect(x - z * .075, y0 - z * .5, z * .15, z * .5); kuj('#7f9fa8', () => { c.moveTo(x - z * .08, y0 - z * .5); c.lineTo(x, y0 - z); c.lineTo(x + z * .08, y0 - z * .5); }); c.fillStyle = '#959ec4'; c.fillRect(x + z * .075, y0 - z * .24, z * .3, z * .24);
      kuj('#a55b4a', () => { c.moveTo(x + z * .075, y0 - z * .24); c.lineTo(x + z * .075, y0 - z * .4); c.lineTo(x + z * .36, y0 - z * .4); c.lineTo(x + z * .4, y0 - z * .24); }); c.fillStyle = '#ffdf9e'; for (let j = 0; j < 4; j++) c.fillRect(x + z * (.11 + j * .07), y0 - z * .17, z * .025, z * .09); c.fillRect(x - z * .015, y0 - z * .4, z * .03, z * .08);
    } else {
      const b = z * .03; kuj('#c9cfe6', () => { c.moveTo(x - b * 1.2, y0); c.lineTo(x + b * 1.2, y0); c.lineTo(x + b * .75, y0 - z * .6); c.lineTo(x - b * .75, y0 - z * .6); }); kuj('#e9edf9', () => { c.moveTo(x - b * .8, y0 - z * .5); c.lineTo(x - b * 2.2, y0 - z * .535); c.lineTo(x - b * 2.2, y0 - z * .575); c.lineTo(x + b * 2.2, y0 - z * .575); c.lineTo(x + b * 2.2, y0 - z * .535); c.lineTo(x + b * .8, y0 - z * .5); });
      c.fillStyle = '#ffdf9e'; c.fillRect(x - b * 2.1, y0 - z * .56, b * 4.2, z * .012); jooneks('#d95b4a', Math.max(1.2, b * .45), () => { c.moveTo(x, y0 - z * .6); c.lineTo(x, y0 - z); });
    }
    silt(`${h} m`, x, y0 - z - (m ? 5 : 9), { k: m ? 13 : 18, p: 800, v, s: '#16214e' }); const t = m ? n.split(/ ja | and /)[0] : n; silt(t, x, y0 + (m ? 17 : 24), { k: Math.max(10, mahuks(t, w * .98, m ? 12 : 15)), p: 650, v: e ? '#ffb98a' : '#dfe6f5', s: '#16213f' });
  });
}
function joonista(t) {
  const T = sekund(t); if (vaade === 'korgus' && R) { taevas(t, ['#0d1a48', '#2f4488', '#d98d6c']); c.save(); c.translate(SUUM.x, SUUM.y); c.scale(SUUM.z, SUUM.z); korvuti(ala(), T); c.restore(); return; }
  const g = liigub(); joonistaPind(); if (!R) return; c.fillStyle = `rgba(11,15,45,${vaade === 'lahi' ? .5 : .3})`; c.fillRect(0, 0, W, H);
  if (vaade === 'lahi') { kaardil(() => { c.lineWidth = px(1.2); c.strokeStyle = 'rgba(223,230,245,.35)'; for (const v of VALD) c.stroke(v.tee); }); lahedalt(ala(), T); } else kaart(ala(), T); if (g) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let v; try { [D, v] = await Promise.all([andmed('tuulikud'), andmed('vool'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  R = D.read; V = v.read.at(-1); const lahim = (x, y) => R.map((q, i) => { const p = lestis(q[1] * 10, q[2] * 10); return [Math.hypot(p[0] - x, p[1] - y), i]; }).sort((a, b) => a[0] - b[0])[0][1];
  L = lava(joonista, { klops: (x, y) => { if (vaade === 'korgus') return; on = lahim(x, y); naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-vaade], [data-k]'); if (!b) return; if (b.dataset.vaade) { vaade = b.dataset.vaade; SUUM.mine(1); } else on = +b.dataset.k; naita(); }; lai.addEventListener('change', naita); naita(); laePind(() => L.uuesti());
})();
