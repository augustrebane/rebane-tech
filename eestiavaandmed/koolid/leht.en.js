// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Üldhariduskoolide arv igal aastal ja praegused koolid öisel kaardil. Failid koolid.json (tooriistad/avaandmed/kultuur.py) ja kool.json (uuenda.py)
let J, K, R, SUURIM, i, siin, kohast = false, LAHIMAD = [], RIDA, L, riba, kirjuta, algus = true;      // R: [aasta, koole]; kohast: pealkiri räägib valitud kohast, mitte aastast; RIDA: majade rea koht lõuendil
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Narva', 736200, 6587600], ['Kuressaare', 411200, 6457900], ['Viljandi', 593600, 6471000], ['Rakvere', 634500, 6581100], ['Võru', 678300, 6416100]];
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
const kaugus = (k, a) => Math.hypot(k.x - a.x, k.y - a.y), SAMAS = 'same place', kui = r => r.d < 30 ? SAMAS : r.min === null ? `${vm(r.d)} as the crow flies` : Teed.km(r.m), koole = n => `${n} ${n === 1 ? 'school' : 'schools'}`;

function naita() {
  const [y, n] = R[i], [A1, nn] = R.at(-1), viim = i === R.length - 1, r = LAHIMAD[0], k = r?.o, MK = Object.values(MAAKOND).map((m, j) => [m, J.mk[j][0], J.mk[j].at(-1)]).sort((a, b) => a[2] - a[1] - b[2] + b[1]);
  if (kohast) { $('pealkiri').textContent = `The nearest school is ${k.n}`; $('alapealkiri').textContent = `${kui(r) === SAMAS ? 'This school is right here' : r.min === null ? `It is ${vm(r.d)} away as the crow flies` : `It is ${Teed.km(r.m)} by road, ${Teed.kuidas(r)}`}. Chosen place: ${siin.t}.`; } else {
    $('pealkiri').textContent = viim ? `Estonia has ${koole(n)}; in ${SUURIM[0]} it had ${SUURIM[1]}` : `In ${y} Estonia had ${koole(n)}`;
    $('alapealkiri').textContent = viim ? 'Many schools have since closed or been merged with another school. Tap the map to see the nearest ones.' : `That was ${n === nn ? 'as many as' : n > nn ? `${n - nn} more than` : `${nn - n} fewer than`} in ${A1}.`;
  }
  sisuks(`${siin ? `${tagasiNool('Back to start')}<h2>Schools nearest to this place</h2>${faktid(LAHIMAD.map(r => [esc(r.o.n), kui(r)]))}<p class="mut">Distance by road, our own calculation.</p>${siin.umbes ? `<p class="mut umbkaudne">Your location is approximate, accurate to within ${vm(siin.umbes)}.</p>` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['koolitee', 'kodu', 'bussiga'])}</div>` : ''}<h2>Where did the number of schools fall most? <small>From ${J.mkalgus} to ${A1}</small></h2>${faktid(MK.slice(0, 5).filter(q => q[2] < q[1]).map(([m, a, b]) => [m, `${a} → ${b}`]))}
    <h2>How many schools has Estonia had?</h2>${faktid([...J.ennem, R.at(-1)].map(([y, n]) => [`In ${y}`, nf(n)]))}<h2>Where are there the fewest students? <small>In ${J.opilased}</small></h2>${faktid(J.vaikesed.map(([v, n]) => [v, `${n} students`]))}<p class="mut">The number of schools is for autumn ${A1}; the school addresses are as of ${kp(K.seis)}.</p><p class="mut">The map shows only today’s schools.</p>`);
  L?.nimi(`Map of Estonia with today’s schools and a row of houses for ${R[0][0]}–${A1}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
let ootel; async function naitaKohta(k) {
  ootel = k; if (!Teed.valmis) { $('info').innerHTML = '<p class="ootab">Finding the way to the school …</p>'; try { await Teed.lae(); } catch (e) { return viga($('info'), e); } if (ootel !== k) return; }
  siin = k; LAHIMAD = Teed.jarjest(k, K.map(o => [kaugus(k, o), o]).sort((a, b) => a[0] - b[0]).slice(0, 25).map(q => q[1]), 'm').slice(0, 3); kohast = true; naita(); document.querySelector('.sisu').scrollTop = 0;
}
function algusesse() { siin = ootel = null; LAHIMAD = []; kohast = false; naita(); }

/* Joonis */
const laiuskraad = y => (Math.atan(Math.exp(y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI;
/** Vaade, mille all jääb `alt` punkti majade rea jaoks vabaks. */
const raam = ([x0, a, x1, b], r, alt) => { const y0 = laiuseks(a), y1 = laiuseks(b), s = Math.min(r.w / (x1 - x0), (r.h - alt) / (y1 - y0)), u = y1 + ((r.h - alt) / s - y1 + y0) / 2; return [x0, laiuskraad(u - r.h / s), x1, laiuskraad(u)]; };
/** Koolimaja: s on maja suurus, (x, y) keskkoht. */
function maja(x, y, s, sein = '#f3ead6') {
  c.fillStyle = '#e0621c'; c.beginPath(); c.moveTo(x - s * .68, y - s * .25); c.lineTo(x, y - s * .86); c.lineTo(x + s * .68, y - s * .25); c.fill(); c.fillStyle = sein; c.fillRect(x - s * .52, y - s * .27, s * 1.04, s * .72);
  c.fillStyle = '#ff9a3c'; if (s > 9) for (const j of [-.33, -.02, .29]) c.fillRect(x + j * s - s * .03, y - s * .1, s * .19, s * .28); else c.fillRect(x - s * .28, y - s * .08, s * .56, s * .3);
}
/** Majade rida pildi all: üks maja on üks aasta, kõrgus on koolide arv. */
function majarida(r, th, m) {
  const T = RIDA = { x: r.x + (m ? 2 : 10), y: r.y + r.h - th + (m ? 6 : 4), w: r.w - (m ? 4 : 20), h: th }, w = T.w / R.length, b = w * .8, korgus = n => (T.h - (m ? 0 : 4)) * n / SUURIM[1], y0 = T.y - (m ? 34 : 60), g = c.createLinearGradient(0, y0, 0, T.y); g.addColorStop(0, 'rgba(11,15,45,0)'); g.addColorStop(1, 'rgba(11,15,45,.86)'); c.fillStyle = g; c.fillRect(0, y0, W, H);
  R.forEach(([, n], j) => {
    const on = j === i, h = korgus(n), x = T.x + j * w, y = T.y + T.h - h, ka = Math.min(b * .55, h * .3); c.fillStyle = on ? '#ff9a5c' : '#6a76bf'; c.beginPath(); c.moveTo(x, y + ka); c.lineTo(x + b / 2, y); c.lineTo(x + b, y + ka); c.fill(); c.fillStyle = on ? '#fff0d6' : '#47508f'; c.fillRect(x, y + ka - .5, b, h - ka + .5);
    if (!m) { c.fillStyle = on ? '#ff9a3c' : '#2a3170'; for (let q = y + ka + 5; q < T.y + T.h - 8; q += 13) { c.fillRect(x + b * .18, q, b * .24, 6); c.fillRect(x + b * .58, q, b * .24, 6); } }
  });
  const [y, n] = R[i], k = m ? 14 : 22, t = `${y}: ${koole(n)}`, tw = laius(t, k, 800) / 2; silt(t, piir(T.x + tw, T.x + T.w - tw, T.x + (i + .4) * w), T.y + T.h - korgus(n) - (m ? 6 : 10), { k, p: 800 });
}
function joonista() {
  const m = MOB(), r = vaba(), th = m ? Math.min(46, r.h * .2) : 104; if (R) sihi(raam(siin ? ymbrus(siin.x, siin.y, piir(5000, 60000, Math.max(...LAHIMAD.map(r => r.d)) * 1.25)) : KOGU_EESTI, r, th + (m ? 14 : 30))); if (algus && R) { PIND.eesti = [...SIHT]; algus = false; } if (liigub()) L.uuesti();
  joonistaPind(); if (!R) return; const km = kilomeeter(), s = m ? piir(3.6, 13, km * 6.6) : piir(13, 22, 11 + km * .8);
  vahele('koolid', K.length + '|' + VALD.length, () => {
    const u = piir(0, 1, (km - 5) / 25); if (u && VALD.length) kaardil(() => { c.strokeStyle = `rgba(200,214,255,${.3 * u})`; c.lineWidth = px(1.2); for (const v of VALD) c.stroke(v.tee); });
    c.fillStyle = 'rgba(11,15,45,.24)'; c.fillRect(0, 0, W, H); const P = K.map(k => lestis(k.x, k.y)).filter(([x, y]) => x > -30 && x < W + 30 && y > -30 && y < H + 30); if (!m) for (const [x, y] of P) hele(x, y, s * 1.5, '#ffb765', .2); for (const [x, y] of P) maja(x, y, s);
  });
  KATE = []; hoia(siin?.t, 0, 0, true); if (siin) {
    const [x, y] = lestis(siin.x, siin.y), P = LAHIMAD.map(({ o }) => [...lestis(o.x, o.y), o.n]), [a, b, n] = P[0], k = m ? 14 : 19; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); Teed.rada(siin, LAHIMAD[0].o).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...lestis(...q))); c.stroke();
    for (const [x, y] of P) maja(x, y, s * 1.25); maja(a, b, s * 1.7, '#fff'); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, m ? 6 : 8, 0, 7); c.fill(); c.fillStyle = '#e0621c'; c.beginPath(); c.arc(x, y, m ? 3.6 : 5, 0, 7); c.fill();
    const w = laius(n, k, 800) / 2 + 6, X = servas(a, w), Y = b < y || b - s * 2 - 6 > y ? b - s * 1.7 - 4 : b + s * 1.2 + k; mahub(x, y + 9, 18, 18); mahub(X, Y, w * 2 - 8, k + 2); silt(n, X, Y, { k, p: 800 });
    for (const [x, y, n] of P.slice(1)) pisisilt(n, servas(x, laius(n, m ? 12 : 15) / 2 + 6), y - s * 1.25 - 3, { k: m ? 12 : 15, s: '#0b0f2d', v: '#ffd9bd' });
  }
  for (const [n, a, b] of m ? LINNAD.slice(0, 5) : LINNAD) { const [x, y] = lestis(a, b), k = m ? 12 : 14, w = laius(n, k) / 2 + 5; if (x < vasakult() || x > W || y > H - th - 40) continue; if (pisisilt(n, servas(x, w), y - 8, { k, s: '#0b0f2d' })) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } }
  majarida(r, th, m);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading schools …</p>'; let a, b; try { [a, b] = await Promise.all([andmed('koolid'), andmed('kool')]); } catch (e) { return viga($('info'), e); }
  J = a; K = Object.assign(b.read.map(([n, , , x, y]) => ({ n, x, y })), { seis: b.kuni }); R = a.read; SUURIM = [...R].sort((p, q) => q[1] - p[1])[0]; i = R.length - 1; const A0 = R[0][0], A1 = R[i][0];
  const vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); naitaKohta(k); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), reas = (x, y) => y > RIDA.y - 10 && y < RIDA.y + RIDA.h + 8 && x >= RIDA.x && x <= RIDA.x + RIDA.w;
  L = lava(joonista, { elav: false, klops: (x, y) => { if (reas(x, y)) return riba.sea(A0 + piir(0, R.length - 1, (x - RIDA.x) / RIDA.w * R.length | 0)); const p = maapunkt(x, y); if (p[0] > 36e4 && p[0] < 75e4 && p[1] > 637e4 && p[1] < 664e4) siit(...LEST.ll(...p)); else teade('This place is outside Estonia.'); } }); L.osutab(true);
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}, ${koole(R[v - A0][1])}`, margid: [A0, 1995, 2010, A1].map(v => [v, `${v}`]), mangi: 4, muutus: v => { i = v - A0; kohast = false; naita(); } });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) naitaKohta(k); else algusesse(); return true; };
  $('info').onclick = e => { if (e.target.closest('.tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naitaKohta(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  alusta(siit, Promise.resolve()); laePind(() => L.uuesti()); laeVallad().then(() => L.uuesti(), () => {});
})();
