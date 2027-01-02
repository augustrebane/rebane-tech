// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mäng „Kaks kohta“: avaandmete esilehe kiire mängu täisversioon. Kaks valda või linna seisavad kaaludel ja küsimus on, kummas on midagi rohkem. Pärast vastust vajub õige koht alla.
// Arvud on failist rahvastik.json (samad mis lehel „Võrdle“), kujud failist rahvastik/piirid.json. Küsimused lähevad raskemaks: kahe koha vahe muutub järjest väiksemaks.
{
let D, K, KUST = -1, ALAD = [], kalle = 0, hoog9 = 0, eelmine9 = 0; const PILT = new Map(), TAUST = ['#10163f', '#39427f', '#ffc08a'], VAHED = [[2, 4], [1.8, 3.2], [1.6, 2.6], [1.45, 2.1], [1.32, 1.75], [1.22, 1.5], [1.14, 1.34], [1.07, 1.2]], EN9 = document.documentElement.lang === 'en';
const kymnendik = v => Number(v).toLocaleString(EN9 ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), pr = v => `${kymnendik(v)}%`, eur = v => `€${nf(v)}`, t9 = k => i => D.t[k].v[i], kohas = n => n.endsWith(' linn') ? `${n}as` : n.endsWith(' vald') ? `${n.slice(0, -4)}vallas` : `${n}as`;
/** Iga teema: tunnus, kust arv tuleb, küsimus, vastuse lause, mis arv see on ja kuidas seda kirjutada. */
const TEEMAD9 = () => [
  ['rahvas', i => D.in[i], 'Which has more people?', n => `${n} has more people`, `Population at the start of ${D.aeg.rahvas}.`, nf],
  ['hind', t9('hind'), 'Where do flats cost more?', n => `Flats cost more in ${n}`, 'Price of a flat per square metre, last 12 months.', eur],
  ['suurus', i => D.km[i], 'Which is larger?', n => `${n} is larger`, 'Area without Lake Peipus and Lake Võrtsjärv.', v => `${v < 100 ? kymnendik(v) : nf(v)} km²`],
  ['tulu', t9('tulu'), 'Where do people earn more?', n => `People earn more in ${n}`, `Monthly income from work before tax, ${D.aeg.tulu}.`, eur],
  ['tihedus', t9('tihedus'), 'Where do people live closer together?', n => `${n} is more densely populated`, 'People per square kilometre.', v => v < 100 ? kymnendik(v) : nf(v)],
  ['lapsed', t9('lapsed'), 'Where is the share of children larger?', n => `${n} has a larger share of children`, 'Share of residents under 15.', pr],
  ['eakad', t9('eakad'), 'Where is the share of older people larger?', n => `${n} has a larger share of older people`, 'Share of people aged 65 and over.', pr],
  ['eramu', t9('eramu'), 'Where do more live in detached houses?', n => `More live in detached houses in ${n}`, 'Share of residents, 2021.', pr],
  ['haridus', t9('haridus'), 'Where do more have a higher education?', n => `More have a higher education in ${n}`, 'Share of people aged 25–64, 2021.', pr],
  ['yksi', t9('yksi'), 'Where do more people live alone?', n => `More live alone in ${n}`, 'Share of adults, 2021.', pr]];
const kuju = n => TYKK.kuju(n, K);
/** Valitud kodukoha vald: siis on see igas teises küsimuses üks pool. */
function kodu() { const k = valitudKoht(); if (!k) return -1; const c9 = document.createElement('canvas').getContext('2d'); return D.ov.findIndex(n => K[n] && c9.isPointInPath(new Path2D(kuju(n).d), (k.x - 36e4) / 100, -(k.y - 637e4) / 100)); }
/** Kaheksa küsimust: iga teema üks kord ja vahe järjest väiksem. Kui sobivat paari ei leia, võtame selle teema, mis läheb. */
function kaheksa() {
  const T = sega(TEEMAD9()), N = D.ov.length, oma = kodu(), olnud = new Set(), Q = [];
  for (const [nr, [a, b]] of VAHED.entries()) for (const [j, q] of T.entries()) {
    const f = q[1]; let P; for (let i = 0; i < 900 && !P; i++) { const x = oma >= 0 && nr % 2 === 0 && i < 500 ? oma : juhuslik(N), y = juhuslik(N), u = f(x), v = f(y), s = Math.max(u, v) / Math.min(u, v); if (x !== y && u && v && s >= a && s <= b && !olnud.has(y) && (x === oma || !olnud.has(x))) P = Math.random() < .5 ? [x, y] : [y, x]; }
    if (!P) continue; P.forEach(i => olnud.add(i)); T.splice(j, 1); Q.push({ q, P, A: P.map(f) }); break;
  } return Q;
}
const oige = Q => Q.A[0] > Q.A[1] ? 0 : 1, vahe9 = Q => Math.max(...Q.A) / Math.min(...Q.A);
/** Tüki pilt valmis lõuendilt; joonistame uuesti ainult siis, kui suurus või reljeef muutub. */
function tykipilt(i, j, w, h) { const v = [i, j, w, h, !!TYKK.pind].join(); let q = PILT.get(v); if (!q) { if (PILT.size > 12) PILT.clear(); const C = document.createElement('canvas'), m = TYKK.joonista(C, kuju(D.ov[i]), w, h, TYKK.VARV[j]); PILT.set(v, q = { C, ...m }); } return q; }
function joonista(t, r, M) {
  const m = MOB(), demo = M.olek === 'a', Q = M.q || M.Q[0], vastas = M.olek === 'v', f = vastas ? M.hoog(900, 150) : 0, o = oige(Q); mangutaust(...TAUST);
  const pea = m ? 0 : 86, cx = r.x + r.w / 2, L = Math.min(r.w * .47, 540), alus = r.y + r.h * (m ? .97 : .93), kiri = m ? 17 : 27, arvk = m ? 24 : 42, riba = kiri * 1.3 + arvk * 1.25, by = alus - riba - r.h * .05, ph = Math.min(by - r.y - pea - r.h * .05 - (m ? 6 : 14), L * .82), pw = L * .86;
  if (!m) lavanimi(demo ? 'Which place wins?' : Q.q[2], r, pea);
  // Kaalud kõiguvad vaikselt; osutatud pool vajub natuke ja õige vastus vajub vedrutades alla
  const siht = vastas ? (o ? 1 : -1) * (3.2 + 5.6 * Math.min(1, Math.log(vahe9(Q)) / Math.log(3))) : KUST >= 0 ? (KUST ? 1 : -1) * 2.2 : rahulik.matches ? 0 : Math.sin(t / 1500) * 1.1, dt = Math.min(3, (t - eelmine9) / 16.7 || 1); eelmine9 = t; if (rahulik.matches) kalle = siht; else { hoog9 += ((siht - kalle) * .035 - hoog9 * .13) * dt; kalle += hoog9 * dt; } const a = piir(-.2, .2, kalle * Math.PI / 180), sa = Math.sin(a), ca = Math.cos(a), koht = L * .53;
  ovaal(cx, alus + 2, L * .22, m ? 5 : 10, 'rgba(4,8,34,.5)'); c.fillStyle = '#c98a2c'; c.beginPath(); c.moveTo(cx - (m ? 5 : 9), by); c.lineTo(cx + (m ? 5 : 9), by); c.lineTo(cx + L * .07, alus); c.lineTo(cx - L * .07, alus); c.fill(); kast(cx - L * .15, alus - (m ? 5 : 9), L * .3, m ? 7 : 13, 4, '#e9b652');
  c.save(); c.translate(cx, by); c.rotate(a); const g = c.createLinearGradient(0, -8, 0, 10); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#c98a2c'); kast(-L, -(m ? 4 : 7), L * 2, m ? 8 : 14, m ? 4 : 7, g); c.restore(); mummu(cx, by, m ? 9 : 16, '#8a5a1c'); mummu(cx, by, m ? 6 : 11, '#ffe2a0'); ALAD = [];
  // Mitu lõuendi punkti on 100 m: pindala küsimuse vastuses on mõlemad tükid ühes mõõtkavas
  const mk = Q.P.map((i, j) => tykipilt(i, j, Math.round(pw), Math.round(ph)).lai / kuju(D.ov[i]).w);
  [0, 1].forEach(j => {
    const s = j ? 1 : -1, x = cx + s * koht * ca, y = by + s * koht * sa - (m ? 4 : 7), hea = vastas && j === o, vale = vastas && M.P[M.nr] === j && j !== o, hiir = KUST === j && M.olek === 'k', e = demo ? 1 : vastas ? 1 : M.hoog(620, 90 * j), i = Q.P[j], w = Math.round(pw), h = Math.round(ph), q = tykipilt(i, j, w, h), kukub = (1 - e) * (by - r.y) * .9;
    if (hea) hele(x, y - h * .45, h * .85 * (.6 + .4 * f), '#ffe2a0', .34 * f); ovaal(x, y, q.lai * .44 * (.5 + .5 * e), m ? 4 : 8, 'rgba(4,8,34,.45)');
    c.save(); c.globalAlpha = vastas && !hea ? 1 - f * .45 : Math.min(1, e * 1.6); c.translate(x, y - kukub); const Z = Q.q[0] === 'suurus' ? Math.min(...mk) / mk[j] : 1, z = hiir ? 1.03 : 1 + (Z - 1) * f; c.scale(z, z); c.drawImage(q.C, -w / 2, -q.all, w, h); c.restore();
    // Nimi ja arv käivad kaalu otsaga kaasa
    const ny = by + s * koht * sa * .8 + r.h * .05 + kiri * .95, n = D.ov[i]; let k = kiri; while (k > 11 && laius(n, k, 800) > L * .96) k -= .5; c.globalAlpha = vastas && !hea ? 1 - f * .25 : e; silt(n, x, ny, { k, p: 800, l: 0, v: '#fff' });
    if (vastas) { const v = Q.q[5](Number.isInteger(Q.A[j]) ? Math.round(Q.A[j] * f) : Math.round(Q.A[j] * f * 10) / 10); silt(f < 1 ? v : Q.q[5](Q.A[j]), x, ny + arvk * 1.08, { k: arvk, p: 800, l: 0, v: hea ? OIGE : vale ? PAKUTUD : '#dfe6ff' }); } c.globalAlpha = 1;
    ALAD.push({ x: cx + (j ? 0 : -L), y: r.y, w: L, h: r.h });
  });
}
const alla = (x, y) => ALAD.findIndex(a => x > a.x && x < a.x + a.w && y > a.y && y < a.y + a.h), anna = (j, M) => { if (M.olek === 'k' && j >= 0) { KUST = -1; M.vasta(j === oige(M.q), j); } };
const vahelause = Q => { const v = vahe9(Q); return Q.q[5] === pr ? `The difference is ${kymnendik(Math.abs(Q.A[0] - Q.A[1]))} percentage points.` : v < 1.95 ? `That is ${Math.round(v * 100 - 100)}% more.` : `That is ${kymnendik(v)} times as much.`; };
manglaadija(async () => {
  [D, K] = await Promise.all([andmed('rahvastik').then(d => d.km ? d : hangi('../andmed/rahvastik.json')), hangi('../rahvastik/piirid.json').then(p => p.k)]);
  const M = mang({ taust: TAUST, elav: true, suum: false, aeg: 15, uued: kaheksa, uus: () => { KUST = -1; }, joonista, demo: () => {}, tunnus: q => q.q[0], liik: true, ajaots: M => M.vasta(false, null, 0),
    klops: (x, y, M) => anna(alla(x, y), M), osutab: (x, y, M) => { KUST = M.olek === 'k' ? alla(x, y) : -1; return KUST >= 0; }, klahv(e, M) { const j = { ArrowLeft: 0, 1: 0, ArrowRight: 1, 2: 1 }[e.key]; if (j === undefined) return false; anna(j, M); return true; },
    kysi: M => ({ p: M.q.q[2], a: 'Tap the place you think wins.', juhis: true, html: `<div class="vastused">${M.q.P.map((i, j) => `<button type="button" data-kumb="${j}">${esc(D.ov[i])}</button>`).join('')}</div>` }),
    vota: (d, M) => { if (d.kumb !== undefined) anna(+d.kumb, M); },
    vastus: M => { const Q = M.q, o = oige(Q), n = D.ov[Q.P[o]]; return { p: Q.q[3](n), a: `${Q.q[4]} ${vahelause(Q)}`, kys: Q.q[2], leht: [`vordle`, 'Compare two places'] }; },
    rida: Q => { const o = oige(Q); return [Q.q[2], `${D.ov[Q.P[o]]} ${Q.q[5](Q.A[o])}, ${D.ov[Q.P[1 - o]]} ${Q.q[5](Q.A[1 - o])}`, null]; } });
  TYKK.lae('../yhis/reljeef-oo.webp', () => { PILT.clear(); M.uuesti(); });
});
}
