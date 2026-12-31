// Elekter Eesti, Soome ja Läti vahel kuude kaupa. Fail ulepiiri.json (tooriistad/avaandmed/energia.py), rida on [kuu, Soomest, Soome, Lätist, Lätti, EstLink 1 sisse, välja, EstLink 2 sisse, välja, mitu tundi on allikas puudu], GWh
let R, i, riba, L, PIIRID; const nait = {}, KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUUS = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
const KUUST = ['', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'], KUUNI = ['jaanuarini', 'veebruarini', 'märtsini', 'aprillini', 'maini', 'juunini', 'juulini', 'augustini', 'septembrini', 'oktoobrini', 'novembrini', ''], LYHIKE = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];
/** Teed algavad Eestis; punktid on 100 meetri sammuga kaardil, y kasvab lõuna poole. Merekaabli juures on veerg, kust tema kogused algavad. */
const MERI = [['EstLink 1', [[1700, 505], [1690, 430], [1750, 150], [1810, -190]], 5], ['EstLink 2', [[3000, 560], [2960, 430], [2820, 150], [2600, -210]], 7]], LATTI = [[[1980, 1990], [1960, 2250], [1900, 2560]], [[2560, 2330], [2540, 2450], [2440, 2640]], [[2880, 1700], [2790, 2200], [2700, 2640]]];
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659628, 6473200], ['Pärnu', 530759, 6471620], ['Viljandi', 593137, 6469928], ['Narva', 733905, 6586018], ['Kuressaare', 411360, 6457453], ['Rakvere', 634419, 6580948], ['Võru', 678415, 6414737]], TULEB = '#ffb84d', LAHEB = '#7cd0ff', KOHT = (x, y) => lestis(365200 + x * 100, 6634100 - y * 100);
const osad = k => { const [y, m] = R[k][0].split('-').map(Number); return [y, m - 1]; }, gwh = v => `${nf(v)}\u00a0GWh`;
function naita() {
  const [, soomest, soome, latist, latti, ...KB] = R[i], [y, m] = osad(i), seisis = [0, 1].filter(k => !KB[k * 2] && !KB[k * 2 + 1]).map(k => MERI[k][0]), vahe = soomest + latist - soome - latti, puudu = R[i][9];
  $('pealkiri').textContent = soomest >= latist ? `${y}. aasta ${KUUS[m]} tuli Soomest ${gwh(soomest)} elektrit${latti > soome ? ` ja Lätti läks ${gwh(latti)}` : ''}` : `${y}. aasta ${KUUS[m]} tuli Lätist ${gwh(latist)} elektrit ja Soomest ${gwh(soomest)}`;
  $('alapealkiri').textContent = `${seisis.length ? `Merekaabel ${seisis[0]} seisis kogu kuu. ` : ''}${vahe > 0 ? `Naabritelt tuli kokku ${gwh(vahe)} rohkem, kui neile läks.` : `Naabritele läks kokku ${gwh(-vahe)} rohkem, kui neilt tuli.`}`;
  const aastad = [...new Set(R.map((_, k) => osad(k)[0]))].map(a => { const K = R.map((r, k) => [r, ...osad(k)]).filter(q => q[1] === a), s = n => K.reduce((s, q) => s + q[0][n], 0), a0 = K[0][2], a1 = K.at(-1)[2]; return [`${a}${a0 ? `, alates ${KUUST[a0]}` : ''}${a1 < 11 ? `, kuni ${KUUNI[a1]}` : ''}`, `Soomest\u00a0${nf(s(1))}, Lätti\u00a0${nf(s(4))}`]; });
  sisuks(`<h2>Kui palju elektrit üle piiri liikus? <small>Gigavatt-tundi (GWh) ${y}. aasta ${KUUS[m]}</small></h2>${seisuread([[soomest, 'Soomest Eestisse', nf(soomest)], [soome, 'Eestist Soome', nf(soome)], [latist, 'Lätist Eestisse', nf(latist)], [latti, 'Eestist Lätti', nf(latti)]])}${puudu ? `<p class="mut">Selle kuu andmetest on allikas puudu ${puudu === 1 ? '1 tund' : `${puudu} tundi`}.</p>` : ''}<h2>Kui palju tuli Soomest ja läks Lätti? <small>Aasta kokku, gigavatt-tundi (GWh)</small></h2>${faktid(aastad)}`);
  L?.nimi(`Eesti kaart, kus nooled näitavad elektri liikumist Soome ja Läti vahel. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}
/** Punkt teel, `u` on 0–1; tee on kolme või nelja punktiga kõverjoon. */
function teel(P, u) { let Q = P; while (Q.length > 1) Q = Q.slice(1).map((q, k) => [Q[k][0] + (q[0] - Q[k][0]) * u, Q[k][1] + (q[1] - Q[k][1]) * u]); return KOHT(...Q[0]); }
/** Üks ühendus: joone laius ja nooled näitavad kogust ja suunda. */
function voog(P, sisse, valja, id, T, m) {
  const s = lahene(nait, id + 's', sisse), v = lahene(nait, id + 'v', valja), kokku = sisse + valja, lai_ = v => 1.5 + Math.sqrt(v / 480) * (m ? 11 : 19), joonel = () => { for (let k = 0; k <= 24; k++) { const p = teel(P, k / 24); k ? c.lineTo(...p) : c.moveTo(...p); } };
  if (!kokku) c.setLineDash([5, 7]); jooneks(kokku ? 'rgba(160,176,230,.35)' : 'rgba(150,158,200,.6)', kokku ? 2 : 2.4, joonel); c.setLineDash([]);
  const [kogus, varv, suund] = sisse >= valja ? [s, TULEB, -1] : [v, LAHEB, 1]; if (kogus >= 2) {
    c.globalAlpha = .3; jooneks(varv, lai_(kogus), joonel); const N = m ? 6 : 9, z = Math.max(3, lai_(kogus) * .62);
    for (let k = 0; k < N; k++) { let u = (k / N + T * .09) % 1; if (suund < 0) u = 1 - u; const p = teel(P, u), e = teel(P, piir(0, 1, u + .02)), f = teel(P, piir(0, 1, u - .02)); c.save(); c.translate(...p); c.rotate(Math.atan2((e[1] - f[1]) * suund, (e[0] - f[0]) * suund)); c.globalAlpha = Math.min(1, Math.min(u, 1 - u) * 9); kuj(varv, () => { c.moveTo(z * 1.25, 0); c.lineTo(-z * .75, z * .9); c.lineTo(-z * .25, 0); c.lineTo(-z * .75, -z * .9); }); c.restore(); } c.globalAlpha = 1;
  }
  if (!kokku) { const [x, y] = teel(P, .5), z = m ? 3.6 : 5.4; ketas(x, y, m ? 9 : 13, '#d2483a'); jooneks('#fff', m ? 2.4 : 3.4, () => { c.moveTo(x - z, y - z); c.lineTo(x + z, y + z); c.moveTo(x + z, y - z); c.lineTo(x - z, y + z); }); }
}
function joonista(t) {
  const m = MOB(), T = sekund(t), r = ala(); joonistaPind(); if (!R) return; KATE = []; const [, soomest, soome, latist, latti, ...KB] = R[i], [y, k] = osad(i);
  c.fillStyle = 'rgba(11,15,45,.22)'; c.fillRect(0, 0, W, H); kaardil(() => { c.lineWidth = px(1); c.strokeStyle = 'rgba(223,230,245,.16)'; for (const q of PIIRID) c.stroke(q); });
  // Soome rannik on üleval, tinglik
  const rand = x => KOHT(0, -190)[1] + Math.sin(x / 57) * 4 + Math.sin(x / 23 + 1) * 2.6; c.fillStyle = '#2a3168'; c.beginPath(); c.moveTo(0, -5); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, rand(x)); c.lineTo(W, -5); c.fill(); jooneks('rgba(200,212,250,.35)', 1.2, () => { for (let x = 0; x <= W + 8; x += 8) x ? c.lineTo(x, rand(x)) : c.moveTo(x, rand(x)); });
  MERI.forEach(([, P, v], j) => voog(P, R[i][v], R[i][v + 1], `s${j}`, T, m)); LATTI.forEach((P, j) => voog(P, latist / 3, latti / 3, `l${j}`, T, m));
  // Riigi nimi, noole suund ja kogus
  const riik = (n, x, y, sisse, valja, nool) => { const tuleb = sisse >= valja, kn = m ? 12 : 16, kk = m ? 17 : 30, s = `${tuleb ? nool[0] : nool[1]} ${gwh(tuleb ? sisse : valja)}`, w = laius(s, kk, 800); x = servas(x, w / 2 + 8); mahub(x, y + kk * 1.05, w, kn + kk * 1.1); silt(n, x, y, { k: kn, v: '#c3cdea', s: '#0b0f2d' }); silt(s, x, y + kk * 1.05, { k: kk, p: 800, v: tuleb ? TULEB : LAHEB, s: '#0b0f2d', l: 5 }); };
  riik('Soome', KOHT(m ? 760 : 820, 0)[0], m ? r.y + 30 : KOHT(0, -60)[1], soomest, soome, '↓↑'); riik('Läti', KOHT(m ? 1080 : 1150, 0)[0], KOHT(0, m ? 2280 : 2380)[1], latist, latti, '↑↓');
  MERI.forEach(([n, P, v], j) => { const [x, y] = teel(P, m ? .74 : .55), k = m ? 11 : 14, on = R[i][v] || R[i][v + 1], nx = x + (m ? 42 : 64); if (m && r.h < 200 && on) return; mahub(nx, y + (on ? 4 : k + 7), laius(n, k), on ? k : k * 2 + 4); silt(n, nx, y + 4, { k, v: on ? '#eef2ff' : '#ff9d8c', s: '#0b0f2d' }); if (!on) silt('seisis', nx, y + (m ? 16 : 21), { k, v: '#ff9d8c', s: '#0b0f2d' }); });
  LINNAD.forEach(([n, a, b], j) => { if (m && j > 3) return; const [x, y] = lestis(a, b), k = m ? 12 : 15; if (pisisilt(n, servas(x, laius(n, k) / 2 + 5), y - 8, { k, p: 600, v: '#c3cdea', s: '#0b0f2d' })) ketas(x, y, 2.4, '#c3cdea'); });
  silt(`${KUUD[k][0].toUpperCase()}${KUUD[k].slice(1)} ${y}`, m ? W - 12 : W - 34, m ? r.b + 4 : r.b - 8, { k: m ? 15 : 28, p: 800, j: 'right', s: '#0b0f2d' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { [a] = await Promise.all([andmed('ulepiiri'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.length - 1; PIIRID = MKD.k.map(K => kujundiks(K.map(lahtikujund))); const nurk = () => { const [x0, x1] = MOB() ? [420, 3850] : [300, 3850], y0 = MOB() ? -330 : -380, LL = (x, y) => LEST.ll(365200 + x * 100, 6634100 - y * 100); PIND.eesti = [...LL(x0, 2900), ...LL(x1, y0)]; }, lyhike = k => { const [y, m] = osad(k); return `${LYHIKE[m]} ${y}`; };
  nurk(); L = lava(joonista); lai.addEventListener('change', () => { nurk(); L.uuesti(); }); laePind(L.uuesti);
  riba = ajariba({ min: 0, max: i, v: i, nimi: 'Kuu', tekst: k => { const [y, m] = osad(k); return `${KUUD[m]} ${y}`; }, silt: lyhike, margid: R.map((_, k) => k).filter(k => !k || k === R.length - 1 || !osad(k)[1]).map(k => [k, lyhike(k)]), mangi: 1.8, muutus: v => { i = v; naita(); } }); naita();
})();
