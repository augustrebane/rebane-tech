// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vales ajas: pildil on ühe aasta Eesti, aga üks asi on teisest ajast. Joonised on failist ../ajatelg/pildid.js, aastad samad mis ajateljel
{
/** Asjad: nimi ja (kui asi võib olla eksinud) lause, millal see Eestisse jõudis, ja lühike silt. */
const ASJAD = {
  linnus: ['Ancient hillfort'], tare: ['Barn dwelling'], tuulik: ['Windmill'], mois: ['Manor'], talu: ['Farmhouse'], kuhi: ['Haystack'], vene: ['Boat'], poder: ['Elk'], kuusk: ['Spruce'], mand: ['Pine'],
  laev: ['Viking Age ship', 'Ships like this sailed more than a thousand years ago.', '8th century'], kindlus: ['Stone castle', 'Stone castles were first built in Estonia in the 13th century.', '13th century'], kirik: ['Stone church', 'Stone churches were first built in Estonia in the 13th century.', '13th century'],
  ylikool: ['University main building', 'The main building of the University of Tartu was completed in 1809.', '1809'], vabrik: ['Factory', 'The great Kreenholm mill in Narva was founded in 1857.', '1857'], vedur: ['Steam engine', 'The first train ran in Estonia in 1870.', '1870'],
  torn: ['Flag on Tall Hermann', 'The blue, black and white flag first rose on the Tall Hermann tower in December 1918.', '1918'], paneel: ['Panel block', 'The panel blocks of Mustamäe were built from the 1960s.', '1960s'], laulukaar: ['Song stage', 'The arch of the Tallinn song festival stage was completed in 1960.', '1960'],
  teletorn: ['TV tower', 'The Tallinn TV tower was completed in 1980.', '1980'], klaastorn: ['Glass high-rise', 'Glass high-rises were built in Tallinn from the late 1990s.', '1990s'], elektrituulik: ['Wind turbine', 'The first modern wind turbine started working at Tahkuna in 1997.', '1997'],
  elron: ['Orange train', 'The orange trains started running in Estonia in 2013.', '2013'], mammut: ['Mammoth', 'Mammoths died out about 10,000 years ago.', 'Ice Age']
};
/** Ajad: [algus, lõpp, mis siis oli, mis siia ei kuulu]. Vead on valitud nii, et vahe on vähemalt viis aastat. */
const AJAD = [
  [800, 1050, 'linnus laev vene poder kuusk mand kuhi', 'kirik kindlus vedur'], [1330, 1400, 'kindlus kirik tare vene poder kuhi kuusk', 'ylikool vabrik mammut'], [1600, 1700, 'kindlus kirik tare vene poder kuhi mand', 'vedur vabrik ylikool'],
  [1820, 1850, 'kirik tuulik ylikool mois tare vene kuhi', 'vedur torn paneel'], [1880, 1910, 'kirik tuulik ylikool mois vedur vabrik tare', 'laulukaar torn teletorn'], [1925, 1938, 'kirik tuulik ylikool vedur vabrik torn talu', 'paneel laulukaar teletorn'],
  [1966, 1974, 'kirik ylikool paneel laulukaar vabrik kuhi poder', 'teletorn elektrituulik klaastorn'], [1999, 2007, 'kirik ylikool paneel laulukaar teletorn torn elektrituulik', 'elron mammut laev'], [2015, 2025, 'kirik ylikool paneel laulukaar teletorn torn elektrituulik elron klaastorn', 'mammut laev']
];
const KORGUS = { kirik: 290, teletorn: 370, torn: 290, klaastorn: 226, elektrituulik: 295, kindlus: 240, linnus: 150, tuulik: 200, vabrik: 200, laev: 168, kuusk: 130, mand: 140, mois: 120, ylikool: 130 }, TAUST = ['#101a4a', '#54407a', '#ffcf8f'];
let KUST = -1, VALGUS = null, ALAD = [], jarg = null; const nimi = a => ASJAD[a][0], viga9 = M => M.q.V.indexOf(M.q.vale);
/** Ühe aja küsimus: laias vaates seitse asja, kitsas viis. */
function kysimus(i) { const [a, b, L, E] = AJAD[i], n = vaba().w < 640 ? 4 : 6, vale = sega(E.split(' '))[0]; return { i, y: a + juhuslik(b - a + 1), vale, V: sega([...sega(L.split(' ')).slice(0, n), vale]) }; }
/** Asjade kohad kahes reas; read ei kata teineteist. */
function kohad(r, V) {
  const m = MOB(), n = V.length, taga = Math.ceil(n / 2), sildid = r.h > 150, s = sildid ? m ? 13 : 20 : 2, pea = m ? r.h > 150 ? 27 : 20 : 92, h = (r.h - pea - (m ? 2 : 20)) / 2, W9 = Math.min(r.w, 1400), x0 = r.x + (r.w - W9) / 2;
  return { m, pea, s, sildid, maa: r.y + pea + h - s, A: V.map((a, i) => { const t = i < taga, k = t ? taga : n - taga, w = W9 / k, kh = h - s - (m ? 2 : 14), x = x0 + w * ((t ? i : i - taga) + .5), y = r.y + pea + h * (t ? 1 : 2) - s; return { a, x, y, w, h, p: Math.min(w * .8 / PILDID.lai(a), kh / (KORGUS[a] || 120), m ? .9 : 1.7) * 100, x0: x - w / 2, y0: y - h + s }; }) };
}
/** Maastik: taevas, kauge metsaserv ja maa. */
function maastik(r, maa, t) {
  const b = W, all = H + 20, k = maa - (MOB() ? 12 : 34); taevas(t, ['#0f1847', '#4a3c7c', '#d98a7a'], .5); mummu(r.x + r.w * .84, r.y + (k - r.y) * .5, MOB() ? 20 : 54, 'rgba(255,214,160,.9)'); hele(r.x + r.w * .84, r.y + (k - r.y) * .5, MOB() ? 90 : 260, '#ffd9a0', .4);
  c.fillStyle = '#2b3a6b'; c.beginPath(); c.moveTo(-5, k); for (let x = -5; x <= b + 10; x += 9) c.lineTo(x, k - 8 - (MOB() ? 7 : 22) * (.55 + .45 * Math.sin(x * .013 + 1)) - ((x / 9 | 0) % 2 ? MOB() ? 4 : 9 : 0)); c.lineTo(b + 10, all); c.lineTo(-5, all); c.fill();
  const g = c.createLinearGradient(0, k, 0, r.y + r.h); g.addColorStop(0, '#3f6b5a'); g.addColorStop(1, '#22453f'); c.fillStyle = g; c.beginPath(); c.moveTo(-5, k + 6); for (let x = 0; x <= b + 40; x += 40) c.lineTo(x, k + 4 + Math.sin(x * .006) * 5); c.lineTo(b + 40, all); c.lineTo(-5, all); c.fill();
}
function joonista(t, r, M) {
  const vastas = M.olek === 'v', demo = M.olek === 'a', q = M.q, { m, pea, s, sildid, maa, A } = kohad(r, q.V), v0 = viga9(M), f = vastas ? M.hoog(800, 150) : 0, tt = rahulik.matches ? 0 : t; ALAD = A; maastik(r, maa, t);
  lavanimi(demo ? 'What does not belong here?' : `The year ${q.y}`, r, pea, m ? 4 : 6);
  A.forEach(({ a, x, y, w, h, p }, i) => {
    const on = vastas && i === v0, vale = vastas && i === M.P[M.nr] && !on, hiir = KUST === i && M.olek === 'k', hamar = VALGUS && !VALGUS.has(i) && M.olek === 'k', s0 = demo ? 1 : M.hoog(460, 55 * i); if (s0 <= 0) { M.uuesti(); return; } if (s0 < 1) M.uuesti(); const aa = s0 * (hamar ? .2 : vastas && !on && !vale ? 1 - f * .5 : 1), varin = on && !rahulik.matches && f < 1 ? Math.sin(t / 32) * 4 * (1 - f) : 0, kiht = h - s;
    c.globalAlpha = s0; if (on || hiir) hele(x, y - kiht * .45, Math.min(w, kiht) * (on ? .75 + .1 * Math.sin(tt / 260) : .6), on ? '#ffe2a0' : '#dfe6ff', on ? .75 * f : .3); c.globalAlpha = aa; ovaal(x, y, PILDID.lai(a) * p / 210, Math.max(2, p * .05), 'rgba(8,20,30,.35)'); const u = demo ? 1 : s0 < 1 ? s0 * (1 + Math.sin(s0 * Math.PI) * .1) : 1; PILDID.pane(a, x + varin, y, p * u, tt, aa);
    c.globalAlpha = aa; const silt9 = on ? `${nimi(a)}: ${ASJAD[a][2]}` : nimi(a); if (sildid || on) { let k = on ? m ? 14 : 22 : m ? 11.5 : 16; while (k > 10 && laius(silt9, k, 750) > w - 6) k -= .5; const lw = laius(silt9, k, 750) + k, X = piir(r.x + lw / 2, r.x + r.w - lw / 2, x), Y = y + (m ? 1 : 4); if (on || vale || hiir) kast(X - lw / 2, Y, lw, k * 1.45, k * .7, on ? '#ffe2a0' : vale ? PAKUTUD : 'rgba(12,18,56,.9)'); silt(silt9, X, Y + k * 1.06, { k, p: on ? 800 : 650, l: on || vale || hiir ? 0 : 3, s: 'rgba(14,34,38,.7)', v: on || vale ? '#2a1430' : '#f3fbf4' }); } c.globalAlpha = 1;
  });
}
const leia = (x, y) => ALAD.findIndex((a, i) => x >= a.x0 && x < a.x0 + a.w && y >= a.y0 && y < a.y0 + a.h && (!VALGUS || VALGUS.has(i))), otsusta = (i, M) => M.vasta(i === viga9(M), i, i === viga9(M) ? VALGUS ? .625 : 1 : 0);
manglaadija(async () => {
  jarg = pakist(AJAD.map((_, i) => i));
  mang({ taust: TAUST, elav: true, suum: false, aeg: 20, liik: true, uued: () => jarg(7).map(kysimus), uus: () => { KUST = -1; VALGUS = null; }, joonista, demo: () => {}, tunnus: q => `aeg${q.i}`, ajaots: M => M.vasta(false, null, 0),
    osutab: (x, y, M) => { if (M.olek !== 'k') return false; const i = leia(x, y); if (i !== KUST) { KUST = i; M.uuesti(); } return i >= 0; }, klops: (x, y, M) => { const i = leia(x, y); if (i >= 0) otsusta(i, M); }, klahv(e, M) { const i = +e.key - 1; if (i >= 0 && i < M.q.V.length && (!VALGUS || VALGUS.has(i))) { otsusta(i, M); return true; } return false; },
    vota(d, M) { if (d.asi !== undefined) otsusta(+d.asi, M); if (d.vihje !== undefined) { const v = viga9(M); VALGUS = new Set([v, ...sega(M.q.V.map((_, i) => i).filter(i => i !== v)).slice(0, 2)]); const L = $('info'); L.querySelector('[data-vihje]').disabled = true; L.querySelectorAll('[data-asi]').forEach(b => { b.disabled = !VALGUS.has(+b.dataset.asi); }); loeEtte(`One of these does not belong here: ${[...VALGUS].sort().map(i => nimi(M.q.V[i])).join(', ')}`); M.uuesti(); } },
    kysi: M => ({ juhis: true, p: `What does not belong in ${M.q.y}?`, a: 'Tap the thing that did not exist yet or was already gone.', html: `<div class="mangnupud"><button type="button" class="nupp vaikne" data-vihje>Hint: leave only three (−30)</button></div><div class="vastused klahvivalik">${M.q.V.map((a, i) => `<button type="button" data-asi="${i}">${esc(nimi(a))}</button>`).join('')}</div>` }),
    vastus: M => ({ p: `Out of place: ${nimi(M.q.vale)}`, a: M.q.vale === 'torn' && M.q.y > 1940 ? 'The blue, black and white flag was banned at the time.' : ASJAD[M.q.vale][1], leht: ['ajatelg', 'Timeline'] }), rida: q => [`The year ${q.y}`, `${nimi(q.vale)}: ${ASJAD[q.vale][2]}`, null] });
});
}
