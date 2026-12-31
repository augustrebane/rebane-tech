// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kaitsealad ja hoiualad kaardil ning mis on sinu lähedal. Fail kaitseala.json (tooriistad/avaandmed/energia.py), rida on [nimi, liik, km², [ringid: esimene punkt ja edasi vahed, 50 m samm punktist 360000, 6370000]]; liigiti on iga liigi km² ilma mereta
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
let D, ALAD, KIHID, L, siin = null, leitud, liik = null, vaade = 'eesti', kirjuta = () => {};
const LIIK = [['National parks', '#ffd257'], ['Nature reserves', '#5fcf80'], ['Landscape reserves', '#5cc8d6'], ['Conservation areas', '#a99be8'], ['Parks, groves and others', '#f59a7a']], SAMM = 50, ALGUS = [697600, 6560800];      // ALGUS: lähivaade, kui kohta ei ole valitud
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659628, 6473200], ['Narva', 733905, 6586018], ['Pärnu', 530759, 6471620], ['Kuressaare', 411360, 6457453], ['Viljandi', 593137, 6469928], ['Rakvere', 634419, 6580948], ['Võru', 678415, 6414737], ['Haapsalu', 473495, 6532844], ['Kärdla', 427820, 6540367], ['Paide', 589243, 6528025], ['Valga', 623194, 6405963], ['Jõhvi', 694494, 6584995], ['Rapla', 546442, 6540210], ['Jõgeva', 638568, 6514082], ['Põlva', 681223, 6439584], ['Otepää', 646885, 6437793], ['Türi', 582020, 6519725], ['Mustvee', 669439, 6526888], ['Põltsamaa', 614700, 6503154], ['Tapa', 611098, 6569931], ['Keila', 522396, 6574917], ['Paldiski', 505647, 6579842], ['Kunda', 643352, 6599247], ['Kiviõli', 668636, 6583333], ['Elva', 642136, 6456563], ['Lihula', 490161, 6505069]];
const ametlik = n => n.replace(/ rahvuspark$/, ' National Park').replace(/ looduskaitseala$/, ' Nature Reserve').replace(/ maastikukaitseala$/, ' Landscape Reserve').replace(/ looduspark$/, ' Nature Park').replace(/ hoiuala( \(|$)/, ' Conservation Area$1').replace(/ mõisa park$/, ' Manor Park').replace(/ park$/, ' Park'), kohanimi = k => k.t.split(', ').pop().replace(/ (linn|alev|alevik)$/, ''), suurus = km => km < 1 ? `${Math.max(1, Math.round(km * 100))} ha` : `${km < 10 ? k1(km) : nf(Math.round(km))} km²`;
/** Alad, mille sees koht on; kui ei ole ühegi sees, siis lähim suurem ala (üle 30 ha) ja kaugus meetrites. */
function leia(k) {
  const x = (k.x - 36e4) / SAMM, y = (k.y - 637e4) / SAMM, sees = ALAD.filter(a => x >= a.r[0] && x <= a.r[2] && y >= a.r[1] && y <= a.r[3] && ringeSees(a.K, x, y)); if (sees.length) return { sees }; let lahim, d = 1e9;
  for (const a of ALAD) {
    if (a.km < .3 || Math.hypot(Math.max(a.r[0] - x, 0, x - a.r[2]), Math.max(a.r[1] - y, 0, y - a.r[3])) >= d) continue;
    for (const P of a.K) P.forEach(([x2, y2], i) => { const [x1, y1] = P[(i || P.length) - 1], dx = x2 - x1, dy = y2 - y1, u = piir(0, 1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1)), q = Math.hypot(x1 + dx * u - x, y1 + dy * u - y); if (q < d) { d = q; lahim = a; } });
  } return { sees, lahim, m: d * SAMM };
}
function naita() {
  leitud = siin && leia(siin); const q = leitud && (leitud.sees[0] || leitud.lahim), n = siin && kohanimi(siin), km = leitud?.m / 1000, osa = Math.round(D.maal);
  if (!siin) { $('pealkiri').textContent = 'About a fifth of Estonia’s land is protected'; $('alapealkiri').textContent = 'Tap the map or type an address to see what is near you.'; }
  else if (leitud.sees.length) { $('pealkiri').textContent = `${n}: this is ${ametlik(q.n)}`; $('alapealkiri').textContent = `This place is protected. The area covers ${suurus(q.km)}.${leitud.sees[1] ? ` ${ametlik(leitud.sees[1].n)} covers the same place.` : ''}`; }
  else { $('pealkiri').textContent = `${n}: the nearest larger protected area is ${ametlik(q.n)}`; $('alapealkiri').textContent = `It is ${km < 1 ? 'less than 1' : `about ${Math.round(km)}`} km away and covers ${suurus(q.km)}.`; }
  sisuks(`${valik('vaade', [['eesti', 'All of Estonia'], ['lahi', 'Close-up']], vaade, 'View')}<h2>How much land is protected?</h2>${tulbaread(LIIK.map(([n, v], k) => [D.liigiti[k], tapiga(v, n), `${nf(D.liigiti[k])} km²`, k]), 'g', liik ?? -1)}<h2>How large are the national parks? <small>Area including the sea</small></h2>${faktid(ALAD.filter(a => !a.k).sort((a, b) => b.km - a.km).map(a => [a.n.replace(' rahvuspark', ''), suurus(a.km)]))}<p class="mut">The map shows ${nf(ALAD.length)} areas as of ${kp(D.kuni)}.</p><p class="mut">The areas on the map cover ${osa}% of the land. If we add the protection sites of rare species, which are not on the public map, the figure is 20%.</p>`);
  const [x, y] = siin ? [siin.x, siin.y] : ALGUS; if (vaade === 'lahi') sihi(ymbrus(x, y, 24e3)); else sihi();
  L?.nimi(`Map of Estonia with its reserves and conservation areas. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}
function joonista() {
  const g = liigub(); joonistaPind(); if (!D) return; const m = MOB(), r = vaba(); KATE = [];
  vahele('alad', `${liik}`, () => {
    c.fillStyle = 'rgba(11,15,45,.3)'; c.fillRect(0, 0, W, H); kaardil(() => {
      for (const k of [3, 2, 1, 0, 4]) { const on = liik === null || liik === k; c.globalAlpha = on ? k === 3 ? .62 : .9 : .12; c.fillStyle = LIIK[k][1]; c.fill(KIHID[k], 'evenodd'); if (on) { c.globalAlpha = 1; c.lineWidth = px(k === 4 ? piir(.7, 2, kilomeeter() * .3) : .8); c.strokeStyle = segu(LIIK[k][1], '#ffffff', .3); c.stroke(KIHID[k]); } } c.globalAlpha = 1;
    });
  });
  if (siin) {
    const a = leitud.sees[0] || leitud.lahim, [x, y] = lestis(siin.x, siin.y), n = ametlik(a.n), k = mahuks(n, r.w - 14, m ? 14 : 19, 800), w = laius(n, k, 800) / 2 + 6, nx = servas(x, w), ny = laes(y - 42, y - 42, r.y + k); kaardil(() => { c.lineWidth = px(2.6); c.strokeStyle = '#fff'; c.stroke(a.tee); });
    hele(x, y, 26, LIIK[a.k][1], .5); kuj('#fff', () => { c.moveTo(x, y); c.bezierCurveTo(x - 5, y - 10, x - 11, y - 15, x - 11, y - 22); c.arc(x, y - 22, 11, Math.PI, 0); c.bezierCurveTo(x + 11, y - 15, x + 5, y - 10, x, y); }); ketas(x, y - 22, 6.5, LIIK[a.k][1]); mahub(x, y, 24, 36); mahub(nx, ny, w * 2, k); silt(n, nx, ny, { k, p: 800, s: '#0b0f2d', l: 5 });
  }
  const kaugel = kilomeeter() < (m ? 2.2 : 3.6); LINNAD.forEach(([n, a, b], i) => { if (kaugel && i > (m ? 6 : 9)) return; const [x, y] = lestis(a, b), k = m ? 12 : 15; if (y > r.y + 14 && x > vasakult() + 12 && x < W - 12 && pisisilt(n, servas(x, laius(n, k) / 2 + 5), y - 8, { k, s: '#0b0f2d' })) ketas(x, y, 2.6, '#fff'); });
  // Lähivaates suuremate alade nimed
  if (vaade === 'lahi') { let n = m ? 4 : 7; for (const a of ALAD) { if (!n) break; if (a === leitud?.sees[0] || a === leitud?.lahim || liik !== null && a.k !== liik) continue; const [x0, y0] = lestis(36e4 + a.r[0] * SAMM, 637e4 + a.r[1] * SAMM), [x1, y1] = lestis(36e4 + a.r[2] * SAMM, 637e4 + a.r[3] * SAMM), x = (x0 + x1) / 2, y = (y0 + y1) / 2; if (x1 - x0 < (m ? 34 : 50)) continue; if (y > r.y + 20 && y < r.y + r.h && pisisilt(ametlik(a.n), x, y, { k: m ? 11 : 13, p: 650, v: '#eef2ff', s: '#0b0f2d' })) n--; } }
  if (g) L.uuesti();
}
function vali(k) { siin = k; vaade = 'lahi'; SUUM.mine(1); ajalukku(kohaAadress(k)); leheKoht(1); naita(); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('kaitseala'); } catch (e) { return viga($('info'), e); }
  ALAD = a.read.map(([n, k, km, R]) => { const r = [1e9, 1e9, -1e9, -1e9], K = R.map(q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) { o.push([x += q[i], y += q[i + 1]]); r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y); } return o; }); return { n, k, km, K, r, tee: kujundiks(K.map(P => P.map(([x, y]) => yhikuks(36e4 + x * SAMM, 637e4 + y * SAMM)))) }; });
  KIHID = LIIK.map((_, k) => { const t = new Path2D(); for (const a of ALAD) if (a.k === k) t.addPath(a.tee); return t; }); D = a;
  L = lava(joonista, { elav: false, klops: (x, y) => { const [E, N] = maapunkt(x, y); kaardilt(...LEST.ll(E, N), k => { kirjuta(k.t); siin = k; ajalukku(kohaAadress(k)); naita(); }); } }); L.osutab(true); laePind(L.uuesti); lai.addEventListener('change', naita);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { siin = null; vaade = 'eesti'; SUUM.mine(1); naita(); });
  $('info').onclick = e => { const b = e.target.closest('[data-vaade], [data-g]'); if (!b) return; if (b.dataset.vaade) { vaade = b.dataset.vaade; SUUM.mine(1); } else liik = liik === +b.dataset.g ? null : +b.dataset.g; naita(); };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; } else meenuta(k => { kirjuta(k.t); siin = k; onKoht(k); });
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve()); naita();
})();
