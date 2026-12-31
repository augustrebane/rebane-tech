// Haigeid aastas enne vaktsiini ja nüüd. Fail vaktsiin.json (tooriistad/avaandmed/toimib.py)
let T, A0, A1, HOLM, haigus = 'Leetrid', L;
// [nimi, millesse haigestuti, mis edasi sai]
const TEAVE = {
  Leetrid: ['Leetrid', 'leetritesse', 'Haigus ei kadunud kohe. Enne vaktsiini haigestus aastas 758 inimest 100 000 kohta, aastatel 1974–1983 veel 128. Kordusdoos lisati 1993. aastal.'],
  Mumps: ['Mumps', 'mumpsi', 'Haigus taandus aegamisi. Vaktsineerimise esimesel kümnel aastal, 1981–1990, haigestus kokku 32 846 inimest. Haigestuda võib ka vaktsineeritud inimene.'],
  Difteeria: ['Difteeria', 'difteeriasse', 'Haigus lakkas Eestis levimast 1964. aastal. Aastatel 1991–1997 haigestus 64 inimest, siis tuli nakkus Venemaalt.'],
  Lastehalvatus: ['Laste&shy;halvatus', 'lastehalvatusse', 'Kõige raskem oli 1958. aasta, kui vaktsineerimine alles algas: siis haigestus 986 inimest. Sellest aastast loeti ka haigeid, kellel halvatust ei olnud. 1959. aastal oli haigeid 60, 1960. aastal 6 ja 1961. aastal 2. Hiljem ei ole Eestis keegi haigestunud.'],
  'Läkaköha': ['Läkaköha', 'läkaköhasse', 'Pärast vaktsineerimise algust vähenes läkaköha palju: aastatel 1945–1956 haigestus aastas 166 inimest 100 000 kohta, aastatel 1972–1981 ligi 4. Hiljem hakkas haigestunute arv jälle kasvama, 2010. aastal oli neid 1295. 2014. aasta kogumiku autorid ei ole tulemusega rahul.'],
};
const inimest = v => v === 1 ? '1 inimene' : `${nf(v)} inimest`, haiget = v => v === 1 ? '1 haige' : `${nf(v)} haiget`;
function naita() {
  const q = T[haigus], [nimi, kuhu, lugu] = TEAVE[haigus], n = q.V.at(-1), puhas = nimi.replace('&shy;', ''); $('pealkiri').innerHTML = `${nimi}: enne vaktsiini ${nf(q.enne)} haiget aastas, nüüd ${q.nyyd ? nf(q.nyyd) : 'mitte ühtegi'}`; $('alapealkiri').textContent = `Nii palju inimesi haigestus Eestis ${kuhu} keskmiselt ühes aastas. Võrdleme aastaid ${q.y0}–${q.y1} ja ${A1 - 9}–${A1}.`;
  sisuks(`${valik('h', Object.keys(TEAVE).filter(k => T[k]).map(k => [k, TEAVE[k][0]]), haigus, 'Haigus')}<h2>${nimi} Eestis</h2>${faktid([['Lapsi hakati vaktsineerima', `${q.algus}. aastal`], [`Haigestus ${A1}. aastal`, n ? inimest(n) : 'mitte keegi'], [`Vaktsineeritud kaheaastasi ${HOLM}. aastal`, `${nf(q.holm)} sajast`]])}<p>${lugu}</p>${Math.max(...q.V) > 5 ? `<h2>Haigeid aastas alates ${A0}. aastast</h2><div id="graafik"></div>` : ''}<p class="mut">Iga täpp pildil on üks haige.</p>`);
  if ($('graafik')) aastagraaf($('graafik'), { algus: A0, V: q.V, nimi: `${puhas} aastate kaupa`, loe: haiget }); L?.nimi(`Kaks täppidest ketast. ${puhas}: enne vaktsiini ${haiget(q.enne)} aastas, nüüd ${haiget(q.nyyd)}.`); L?.uuesti();
}
/* Tähti taevas ei ole, sest iga täpp on siin üks haige */
const seis = {};
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a'], false); if (!T) return; const m = MOB(), r = vaba(), q = T[haigus], mx = Math.max(...Object.values(T).map(d => d.enne)), ul = m ? 42 : 86, R = Math.min(r.w / 2.96, (r.h - ul) / 2 - 4), R2 = Math.max(m ? 40 : 90, R * .42), all = [[q.y0, q.y1], [A1 - 9, A1]].map(([a, b]) => `aastas, ${a}–${b}`), vahe = Math.max(R * .12, all.reduce((w, a) => w + laius(a, m ? 12 : 18, 600) / 2, m ? 6 : 24) - R - R2), p = R / (Math.sqrt(mx) * .564 + 1), yl = r.y + (r.h - ul - R * 2) / 2, y0 = yl + ul + R, x0 = r.x + (r.w - R * 2 - R2 * 2 - vahe) / 2 + R, x1 = x0 + R + vahe + R2;
  const n = Math.round(lahene(seis, 'n', q.enne)), k = Math.round(lahene(seis, 'k', q.nyyd)), B = R + 4, paigal = n === q.enne, C = tapiketas('enne', paigal ? n : mx, p, B, SOE, mx);
  hele(x0, y0, R * 1.25 * Math.max(.25, Math.sqrt(n / mx)), '#ff8a4a', .22); c.strokeStyle = 'rgba(223,230,245,.14)'; c.lineWidth = 1; for (const [x, a] of [[x0, R + 3], [x1, R2]]) { c.beginPath(); c.arc(x, y0, a, 0, 7); c.stroke(); }
  c.save(); c.translate(x0, y0); if (!paigal) { c.beginPath(); c.arc(0, 0, p * Math.sqrt(n) * .564 + p * .4, 0, 7); c.clip(); } c.rotate(t / 60000); c.drawImage(C, -B, -B, B * 2, B * 2); c.restore();
  const tapp = (i, a, v, h) => { const [u, w] = tapiKoht(i, p), x = x1 + u, y = y0 + w; if (h) return hele(x, y, a, v, h); c.fillStyle = v; c.beginPath(); c.arc(x, y, a, 0, 7); c.fill(); }; for (let i = 0; i < k; i++) tapp(i, Math.max(5, p * 1.6), '#ff9a5c', .6 / Math.sqrt(k) + .1); for (let i = 0; i < k; i++) tapp(i, Math.max(.8, p * .36), '#ffe3ad');
  for (const [x, a, v] of [[x0, all[0], q.enne], [x1, all[1], q.nyyd]]) { silt(haiget(v), x, yl + (m ? 14 : 32), { k: m ? 18 : 32, p: 800, s: '#12163f' }); silt(a, x, yl + (m ? 30 : 58), { k: m ? 12 : 18, p: 600, v: '#c3cdea', s: '#12163f' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('vaktsiin'); } catch (e) { return viga($('info'), e); }
  A0 = a.algus; A1 = +a.kuni; HOLM = a.holm; T = Object.fromEntries(a.read.map(([n, kokku, y0, y1, algus, V, holm]) => [n, { y0, y1, algus, V, holm, enne: Math.round(kokku / (y1 - y0 + 1)), nyyd: Math.round(V.slice(-10).reduce((x, y) => x + y, 0) / 10) }]));
  L = lava(joonista); naita(); $('info').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { haigus = b.dataset.h; naita(); } };
})();
