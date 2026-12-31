// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Haigeid aastas enne vaktsiini ja nüüd. Fail vaktsiin.json (tooriistad/avaandmed/toimib.py)
let T, A0, A1, HOLM, haigus = 'Leetrid', L;
// [nimi, millesse haigestuti, mis edasi sai]
const TEAVE = {
  Leetrid: ['Measles', 'measles', 'The disease did not disappear at once. Before the vaccine 758 people per 100,000 fell ill each year; in 1974–1983 it was still 128. A second dose was added in 1993.'],
  Mumps: ['Mumps', 'mumps', 'The disease faded slowly. In the first ten years of vaccination, 1981–1990, a total of 32,846 people fell ill. A vaccinated person can still catch it.'],
  Difteeria: ['Diphtheria', 'diphtheria', 'The disease stopped spreading in Estonia in 1964. In 1991–1997, 64 people fell ill; that time the infection came from Russia.'],
  Lastehalvatus: ['Polio', 'polio', 'The worst year was 1958, when vaccination was only starting: 986 people fell ill. From that year on, cases without paralysis were counted too. There were 60 cases in 1959, 6 in 1960 and 2 in 1961. Nobody in Estonia has caught it since.'],
  'Läkaköha': ['Whooping cough', 'whooping cough', 'After vaccination began, whooping cough dropped sharply: from 166 people per 100,000 a year in 1945–1956 to almost 4 in 1972–1981. Later the number rose again; in 2010 there were 1,295 cases. The authors of the 2014 report are not satisfied with the result.'],
};
const inimest = v => v === 1 ? '1 person' : `${nf(v)} people`, haiget = v => v === 1 ? '1 case' : `${nf(v)} cases`;
function naita() {
  const q = T[haigus], [nimi, kuhu, lugu] = TEAVE[haigus], n = q.V.at(-1), puhas = nimi.replace('&shy;', ''); $('pealkiri').innerHTML = `${nimi}: ${nf(q.enne)} cases a year before the vaccine, ${q.nyyd ? nf(q.nyyd) : 'none'} now`; $('alapealkiri').textContent = `This is how many people a year caught ${kuhu} in Estonia, on average, in ${q.y0}–${q.y1} and in ${A1 - 9}–${A1}.`;
  sisuks(`${valik('h', Object.keys(TEAVE).filter(k => T[k]).map(k => [k, TEAVE[k][0]]), haigus, 'Disease')}<h2>${nimi} in Estonia</h2>${faktid([['Vaccination of children began', `in ${q.algus}`], [`Fell ill in ${A1}`, n ? inimest(n) : 'nobody'], [`Two-year-olds vaccinated in ${HOLM}`, `${nf(q.holm)} in 100`]])}<p>${lugu}</p>${Math.max(...q.V) > 5 ? `<h2>Cases per year since ${A0}</h2><div id="graafik"></div>` : ''}<p class="mut">Each dot in the picture stands for one case.</p>`);
  if ($('graafik')) aastagraaf($('graafik'), { algus: A0, V: q.V, nimi: `${puhas} by year`, loe: haiget }); L?.nimi(`Two discs made of dots. ${puhas}: ${haiget(q.enne)} a year before the vaccine, ${haiget(q.nyyd)} now.`); L?.uuesti();
}
/* Tähti taevas ei ole, sest iga täpp on siin üks haige */
const seis = {};
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a'], false); if (!T) return; const m = MOB(), r = vaba(), q = T[haigus], mx = Math.max(...Object.values(T).map(d => d.enne)), ul = m ? 42 : 86, R = Math.min(r.w / 2.96, (r.h - ul) / 2 - 4), R2 = Math.max(m ? 40 : 90, R * .42), all = [[q.y0, q.y1], [A1 - 9, A1]].map(([a, b]) => `a year, ${a}–${b}`), vahe = Math.max(R * .12, all.reduce((w, a) => w + laius(a, m ? 12 : 18, 600) / 2, m ? 6 : 24) - R - R2), p = R / (Math.sqrt(mx) * .564 + 1), yl = r.y + (r.h - ul - R * 2) / 2, y0 = yl + ul + R, x0 = r.x + (r.w - R * 2 - R2 * 2 - vahe) / 2 + R, x1 = x0 + R + vahe + R2;
  const n = Math.round(lahene(seis, 'n', q.enne)), k = Math.round(lahene(seis, 'k', q.nyyd)), B = R + 4, paigal = n === q.enne, C = tapiketas('enne', paigal ? n : mx, p, B, SOE, mx);
  hele(x0, y0, R * 1.25 * Math.max(.25, Math.sqrt(n / mx)), '#ff8a4a', .22); c.strokeStyle = 'rgba(223,230,245,.14)'; c.lineWidth = 1; for (const [x, a] of [[x0, R + 3], [x1, R2]]) { c.beginPath(); c.arc(x, y0, a, 0, 7); c.stroke(); }
  c.save(); c.translate(x0, y0); if (!paigal) { c.beginPath(); c.arc(0, 0, p * Math.sqrt(n) * .564 + p * .4, 0, 7); c.clip(); } c.rotate(t / 60000); c.drawImage(C, -B, -B, B * 2, B * 2); c.restore();
  const tapp = (i, a, v, h) => { const [u, w] = tapiKoht(i, p), x = x1 + u, y = y0 + w; if (h) return hele(x, y, a, v, h); c.fillStyle = v; c.beginPath(); c.arc(x, y, a, 0, 7); c.fill(); }; for (let i = 0; i < k; i++) tapp(i, Math.max(5, p * 1.6), '#ff9a5c', .6 / Math.sqrt(k) + .1); for (let i = 0; i < k; i++) tapp(i, Math.max(.8, p * .36), '#ffe3ad');
  for (const [x, a, v] of [[x0, all[0], q.enne], [x1, all[1], q.nyyd]]) { silt(haiget(v), x, yl + (m ? 14 : 32), { k: m ? 18 : 32, p: 800, s: '#12163f' }); silt(a, x, yl + (m ? 30 : 58), { k: m ? 12 : 18, p: 600, v: '#c3cdea', s: '#12163f' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('vaktsiin'); } catch (e) { return viga($('info'), e); }
  A0 = a.algus; A1 = +a.kuni; HOLM = a.holm; T = Object.fromEntries(a.read.map(([n, kokku, y0, y1, algus, V, holm]) => [n, { y0, y1, algus, V, holm, enne: Math.round(kokku / (y1 - y0 + 1)), nyyd: Math.round(V.slice(-10).reduce((x, y) => x + y, 0) / 10) }]));
  L = lava(joonista); naita(); $('info').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { haigus = b.dataset.h; naita(); } };
})();
