// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kes võitis?: ühe aasta neli Eurolaulu või Eesti Laulu finalisti on laval, leia võitja. Andmed on failist ../eestilaul/laulud.json
{
let D, pakk, NELI = [], KUST = -1, ALAD = []; const TAUST = ['#0f0a2e', '#3b1d5c', '#ffcf8f'], KUUED = ['#2f7f8f', '#b0475f', '#5a55b8', '#c2762f', '#3f8a5c', '#8a4a9c', '#3d6db5'], voistlus = y => y < 2009 ? 'Eurolaul' : 'Eesti Laul';
/** Võitja ja kolm teist sama aasta finalisti; sama esitaja ei ole kaks korda. */
function uus(M) { const L = D[M.q], [v, ...R] = L, VALITUD = [v]; for (const x of sega(R)) { if (!VALITUD.some(y => y[0].split(/, | ja /).some(n => x[0].includes(n)) || x[0].split(/, | ja /).some(n => y[0].includes(n)))) VALITUD.push(x); if (VALITUD.length === 4) break; } NELI = sega(VALITUD).map((x, i) => ({ kes: x[0], lugu: x[1], voit: x === v, v: KUUED[(M.q * 3 + i * 2) % KUUED.length] })); KUST = -1; }
const voitja = () => NELI.findIndex(x => x.voit);
/** Nelja esineja kohad: laias vaates kõrvuti, kitsas kaks ja kaks. */
function kohad(r) { const m = MOB(), kaks = r.w < 640, v = m ? 8 : 18, pea = m ? 30 : 74, n = kaks ? 2 : 4, w = Math.min((r.w - v * (n - 1)) / n, 300), h = kaks ? (r.h - pea - v) / 2 : Math.min(r.h - pea - 20, 600), x0 = r.x + (r.w - w * n - v * (n - 1)) / 2, y0 = r.y + pea + (kaks ? 0 : (r.h - pea - 20 - h) / 2); return { m, kaks, pea, A: NELI.map((_, i) => ({ x: x0 + (i % n) * (w + v), y: y0 + Math.floor(i / n) * (h + v), w, h })) }; }
/** Kuldne auhind: kristallist mikrofon alusel. */
function auhind(x, y, s, t) { hele(x, y - s * .5, s * 1.3, '#ffe2a0', .55); const g = c.createLinearGradient(x - s * .4, 0, x + s * .4, 0); g.addColorStop(0, '#ffe9b0'); g.addColorStop(.5, '#fff8e6'); g.addColorStop(1, '#e0a63f'); kast(x - s * .1, y - s * .55, s * .2, s * .5, s * .06, g); mummu(x, y - s * .78, s * .3, g); c.strokeStyle = 'rgba(150,95,20,.55)'; c.lineWidth = Math.max(1, s * .035); for (const d of [-.14, 0, .14]) { c.beginPath(); c.moveTo(x - s * .25, y - s * (.78 + d)); c.lineTo(x + s * .25, y - s * (.78 + d)); c.stroke(); } kast(x - s * .32, y - s * .1, s * .64, s * .15, s * .05, '#c98a2c'); }
function joonista(t, r, M) {
  const vastas = M.olek === 'v', q = kohad(r), { m, kaks, pea } = q, v0 = voitja(), f = vastas ? M.hoog(900, 250) : 0; saal(t, ['#0f0a2e', '#2f1a5c', '#7a3a66'], false); ALAD = q.A;
  lavanimi(M.olek === 'a' ? 'Eesti Laul' : M.q < 2009 ? `Eurolaul ${M.q}` : `Eesti Laul ${M.q}`, r, pea);
  NELI.forEach((x, i) => {
    const a = q.A[i], hea = vastas && i === v0, vale = vastas && i === M.P[M.nr] && i !== v0, hiir = KUST === i && !vastas, tume = vastas && !hea ? 1 - f * .62 : 1, s0 = M.hoog(450, 80 * i), kiri = kaks ? Math.min(58, a.h * .46) : 112, R = Math.min(a.w * (kaks ? .17 : .3), (a.h - kiri) * .33), X = kaks ? a.x + a.w * .5 : a.x + a.w / 2, laius9 = a.w, py = a.y + a.h - kiri - R * .22, Y = py - R * 1.12 - (hea && !rahulik.matches ? Math.abs(Math.sin(t / 260)) * R * .12 * f : 0);
    if (s0 < 1) M.uuesti(); c.globalAlpha = s0;
    // valgusvihk, lavaring ja kaart
    const vv = hea ? '#ffe2a0' : vale ? '#ff9a5c' : '#c9b8ff', g = c.createLinearGradient(0, a.y, 0, py); g.addColorStop(0, `${vv}${hea ? 'a6' : hiir ? '77' : '4d'}`); g.addColorStop(1, `${vv}08`); c.globalAlpha = s0 * (vastas && !hea && !vale ? 1 - f * .8 : 1); c.fillStyle = g; c.beginPath(); c.moveTo(X - R * .2, a.y); c.lineTo(X + R * .2, a.y); c.lineTo(X + R * 1.3, py + R * .2); c.lineTo(X - R * 1.3, py + R * .2); c.fill(); ovaal(X, py, R * 1.15, R * .24, `${vv}${hea || hiir ? '88' : '44'}`);
    c.globalAlpha = s0 * tume; muusik(X, Y, R, null, t, { v: x.v }); const y1 = a.y + a.h - kiri; vastusekaart(a.x, y1, a.w, kiri, hea ? 'hea' : vale ? 'vale' : hiir ? 'hiir' : '');
    const [k, L] = mahutatud(x.kes, a.w - 18, kiri * (kaks ? .56 : .54), m ? 15 : 23, 11), k2 = m ? 12 : 17, yh = L.length * k * 1.1 + k2 * 1.25, yy = y1 + (kiri - yh) / 2; L.forEach((z, j) => silt(z, a.x + a.w / 2, yy + k * (.86 + j * 1.1), { k, p: 800, l: 0, v: '#fff' })); silt(mahutaRead(`“${x.lugu}”`, a.w - 16, k2, 600, 1)[0], a.x + a.w / 2, yy + yh - k2 * .22, { k: k2, p: 600, l: 0, v: '#d9c9f2' });
    if (hea && f > .3) { c.globalAlpha = (f - .3) / .7; auhind(X + R * 1.35, py - R * .1, R * (kaks ? .95 : .8), t); } c.globalAlpha = 1;
  });
  if (!kaks) publik(t, H + 8, 46);
}
const leia = (x, y) => ALAD.findIndex(a => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h), otsusta = (i, M) => M.vasta(i === voitja(), i, i === voitja() ? 1 : 0);
manglaadija(async () => {
  D = await hangi('../eestilaul/laulud.json'); pakk = pakist(Object.keys(D).map(Number).filter(y => y > 1993));
  mang({ taust: TAUST, elav: true, suum: false, aeg: 20, uued: () => pakk(7), uus, joonista, demo: () => {}, tunnus: q => `a${q}`, ajaots: M => M.vasta(false, null, 0),
    osutab: (x, y, M) => { if (M.olek !== 'k') return false; const i = leia(x, y); if (i !== KUST) { KUST = i; M.uuesti(); } return i >= 0; }, klops: (x, y, M) => { const i = leia(x, y); if (i >= 0) otsusta(i, M); }, klahv(e, M) { const i = +e.key - 1; if (i >= 0 && i < 4) { otsusta(i, M); return true; } return false; }, vota(d, M) { if (d.kes !== undefined) otsusta(+d.kes, M); },
    kysi: M => ({ juhis: true, p: `Who won ${voistlus(M.q)} in ${M.q}?`, a: 'Tap the winner on stage.', html: `<div class="vastused klahvivalik">${NELI.map((x, i) => `<button type="button" data-kes="${i}">${esc(x.kes)}: ${esc(x.lugu)}</button>`).join('')}</div><p class="mut">${M.q < 2009 ? 'The contest was then called Eurolaul.' : 'Since 2009 the contest has been called Eesti Laul.'}</p>` }),
    vastus: M => { const v = NELI[voitja()]; return { p: `The winner was ${v.kes}`, a: M.q === 2020 ? `The winning song was “${v.lugu}”. Eurovision was cancelled in 2020.` : `The winning song was “${v.lugu}”.`, leht: ['eestilaul', 'Eesti Laul'] }; },
    rida: (q, i, M) => [`${voistlus(q)} ${q}`, `${D[q][0][0]}: “${D[q][0][1]}”`, null] });
});
}
