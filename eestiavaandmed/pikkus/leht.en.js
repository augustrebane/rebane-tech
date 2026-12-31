// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eestlaste keskmine pikkus põlvest põlve, sünniaastad 1896–1996. Andmed failist pikkus.json (tooriistad/avaandmed/maailm.py)
let R, KOHT, UUS, sugu = 0, a = 1996, taga = null, L, riba;      // R: riik → [naised, mehed], sentimeetrid sünniaasta järgi alates 1896; sugu 0 naised, 1 mehed; a: lugeja sünniaasta; taga: riik eestlaste selja taga
const ALGUS = 1896, KES = ['women', 'men'], NUPUD = ['Women', 'Men'], VANEM = [['your |year', 'mother', 'grand-|mother', 'great-|grand-|mother', ''], ['your |year', 'father', 'grand-|father', 'great-|grand-|father', '']], cm = v => `${komakohaga(v)} cm`, terve = t => t.replace('t-|', 't-').replace(/-?\|/, '');
const pikk = (k, y) => R[k][sugu][y - ALGUS], kasv = k => Math.round(pikk(k, 1996) - pikk(k, ALGUS)), pluss = v => `+${v} cm`;
/** Põlved: [sünniaasta, mitmes põlv tagasi], vanem enne; põlve vahe on 25 aastat. */
const polved = () => [4, 3, 2, 1, 0].map(i => [a - 25 * i, i]).filter(q => q[0] >= ALGUS);

function naita() {
  const J = polved(), w = J.length > 2 ? 50 : 25, [k0, k1, tapne, vana] = KOHT[sugu];
  $('pealkiri').textContent = `Estonian ${KES[sugu]} have grown about ${kasv('EE')} cm taller in a hundred years`; $('alapealkiri').textContent = `Drag the slider to the year you were born. ${NUPUD[sugu]} born in ${a} grew to ${cm(pikk('EE', a))} on average, those born ${w} years earlier to ${cm(pikk('EE', a - w))}. The difference is about ${Math.round(pikk('EE', a) - pikk('EE', a - w))} cm.`;
  sisuks(`${valik('s', NUPUD.map((t, i) => [i, t]), sugu, 'Whose height')}<h2>Estonian ${KES[sugu]} by generation <small>Average height by year of birth</small></h2>${faktid([...J].reverse().map(([y, i]) => [`Born in ${y}${i && i < 4 ? ` (${terve(VANEM[sugu][i])})` : ''}`, cm(pikk('EE', y))]))}<h2>How much taller did people grow in different countries? <small>Difference between those born in 1896 and in 1996</small></h2>${tulbaread(Object.keys(R).sort((a, b) => kasv(b) - kasv(a)).map(k => [kasv(k), RIIGID[k], pluss(kasv(k)), k]), 'k', taga || 'EE')}${faktid([['Newer study: 19-year-olds in 2019', cm(UUS[sugu])], ['Estonia’s rank among 200 countries (born in 1996)', `${k0}–${k1}`]])}<p class="mut">The heights are estimates: the figure for those born in 1996 may be out by about ${cm(tapne)}, and for those born in 1896 by about ${cm(vana)}.</p>`);
  L.nimi(`Estonian ${KES[sugu]} side by side, ${J.map(q => `born in ${q[0]}: ${cm(pikk('EE', q[0]))}`).join('; ')}.`); L.uuesti();
}

/* Joonis */
/** Inimese kuju: jalatallad on punktis (x, y), h on kogu pikkus. */
function inimene(x, y, h, v, naine) {
  c.fillStyle = c.strokeStyle = v; c.lineCap = c.lineJoin = 'round'; const X = q => x + q * h, Y = q => y - q * h, o = naine ? .105 : .125, t = naine ? .068 : .088, p = naine ? .098 : .088, kuju = f => { c.beginPath(); f(); c.fill(); };
  kuju(() => c.ellipse(x, Y(.932), h * .056, h * .068, 0, 0, 7)); if (naine) kuju(() => { c.moveTo(X(-.057), Y(.94)); c.quadraticCurveTo(X(-.062), Y(.9), X(-.07), Y(.878)); c.quadraticCurveTo(x, Y(.868), X(.07), Y(.878)); c.quadraticCurveTo(X(.062), Y(.9), X(.057), Y(.94)); });
  kuju(() => c.rect(X(-.022), Y(.88), h * .044, h * .05)); kuju(() => { c.moveTo(X(-.03), Y(.85)); c.quadraticCurveTo(X(-o), Y(.845), X(-o), Y(.79)); for (const [a, b] of [[-t, .62], [-p, .48], [p, .48], [t, .62], [o, .79]]) c.lineTo(X(a), Y(b)); c.quadraticCurveTo(X(o), Y(.845), X(.03), Y(.85)); });
  c.lineWidth = h * (naine ? .036 : .044); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(X(s * (o - .016)), Y(.8)); c.lineTo(X(s * (o + .008)), Y(.63)); c.lineTo(X(s * (o + .012)), Y(.47)); } c.stroke();
  for (const s of [-1, 1]) { kuju(() => { [[.006, .5], [p, .5], [.078, .27], [.066, .02], [.02, .02], [.016, .27]].forEach(([a, b]) => c.lineTo(X(s * a), Y(b))); }); kast(X(s * .052) - h * .04, Y(.028), h * .08, h * .028, h * .012, v); }
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#1a2158', '#2b3479', '#3b458f']); if (!R) return;
  const J = polved(), n = J.length, vasak = r.x + (m ? 32 : 64), maa = r.y + r.h - (m ? 46 : 80), z = (maa - r.y - (m ? 74 : 120)) / (sugu ? 185 : 172), samm = Math.min((r.x + r.w - vasak - (m ? 0 : 20)) / n, m ? 120 : 230), x0 = vasak + (r.x + r.w - vasak - samm * n) / 2, laiali = h => Math.min(1, samm * (taga ? .86 : 1.05) / (h * .29)), kuju = (x, h, v) => { c.save(); c.translate(x, maa); c.scale(laiali(h), 1); inimene(0, 0, h, v, !sugu); c.restore(); };
  c.fillStyle = '#151b4a'; c.fillRect(0, maa, W, H - maa); c.fillStyle = 'rgba(223,230,255,.16)'; c.fillRect(0, maa, W, 2); for (let v = 10; v <= 180; v += 10) { const s = v % 50 === 0; c.fillStyle = `rgba(223,230,255,${s ? .3 : .08})`; c.fillRect(vasak - (m ? 4 : 8), maa - v * z, W, s ? 1.4 : 1); if (s) kiri(`${v}`, vasak - (m ? 7 : 14), maa - v * z + 4.5, m ? 12 : 15, '#c3cdea', 600, 'right'); } kiri('cm', vasak - (m ? 7 : 14), maa - 4, m ? 12 : 15, '#c3cdea', 600, 'right');
  // Riba näitab, kui palju on põlved kokku kasvanud
  const P = J.map(([y, i]) => lahene(naita, `h${sugu}${i}`, pikk('EE', y), .2) * z), y1 = maa - P[0], y2 = maa - P.at(-1); c.fillStyle = 'rgba(255,154,92,.2)'; c.fillRect(vasak - (m ? 4 : 8), y2, W, y1 - y2); c.setLineDash(m ? [5, 4] : [8, 6]); c.strokeStyle = '#ff9a5c'; c.lineWidth = m ? 1.4 : 2; for (const y of [y1, y2]) { c.beginPath(); c.moveTo(vasak - (m ? 4 : 8), y); c.lineTo(W, y); c.stroke(); } c.setLineDash([]);
  if (taga) J.forEach(([y, i], j) => kuju(x0 + samm * (j + .7), lahene(naita, `t${sugu}${taga}${i}`, pikk(taga, y), .2) * z, '#46529f'));
  J.forEach(([y, i], j) => {
    const x = lahene(naita, `x${i}`, x0 + samm * (j + .5) - (taga ? samm * .12 : 0), .16), on = !i, v = on ? '#ffc39a' : '#c3cdea'; if (on) { c.shadowColor = 'rgba(255,138,71,.6)'; c.shadowBlur = m ? 14 : 28; } kuju(x, P[j], on ? '#ff8a47' : segu('#aab6f2', '#7382d0', i / 4)); c.shadowBlur = 0; c.shadowColor = 'transparent';
    const k = m ? on ? 14 : 13 : on ? 21 : 18, T = komakohaga(pikk('EE', y)), w = laius(T, k, 800) / 2 + (m ? 5 : 8), b = y2 - (m ? 9 : 15); if (on) { kast(x - w, b - k * 1.05, w * 2, k * 1.45, k * .45, '#e0621c'); kiri(T, x, b, k, '#fff', 800); } else silt(T, x, b, { k, p: 800, s: '#2a3277', v: '#f3f6ff' });
    kiri(`${y}`, x, maa + (m ? 16 : 27), m ? 14 : 19, on ? '#ffc39a' : '#fff', 800); const s = m ? 12.5 : 16, N = VANEM[sugu][i], uks = terve(N); if (laius(uks, s, 650) < samm - 4) kiri(uks, x, maa + (m ? 31 : 50), s, v, 650); else N.split('|').forEach((q, u) => kiri(q.trim(), x, maa + (m ? 30 : 50) + u * (m ? 13 : 18), s, v, 650));
  });
  const k = m ? 24 : 40, x = (vasak + r.x + r.w) / 2, y = r.y + k * (m ? .95 : 1.05), [ees, viim] = [J[0][0], J.at(-1)[0]], vahe = k => Math.round(pikk(k, viim) - pikk(k, ees)); silt(`about ${pluss(vahe('EE'))}`, x, y, { k, p: 800, s: '#1a2158', l: 5, v: '#ffc39a' }); const s = m ? 13.5 : 18; silt(taga ? `behind, ${RIIGID[taga]}: about ${pluss(vahe(taga))}` : `born in ${ees} and ${viim}`, x, y + s * 1.4, { k: s, p: 650, s: '#1a2158', v: '#dfe6ff' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { d = await andmed('pikkus'); } catch (e) { return viga($('info'), e); }
  R = Object.fromEntries(d.read.map(([k, n, m]) => [k, [n, m]])); KOHT = d.koht; UUS = d.uus; L = lava(joonista);
  riba = ajariba({ min: 1921, max: 1996, v: a, nimi: 'Your year of birth', tekst: v => `${v}`, margid: [[1921, 'born in 1921'], [1996, '1996']], mangi: 11, muutus: v => { a = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-s], [data-k]'); if (!b) return; if (b.dataset.k) taga = b.dataset.k === 'EE' || b.dataset.k === taga ? null : b.dataset.k; else sugu = +b.dataset.s; naita(); };
})();
