// Ehita ajatelg: iga sündmus tuleb panna ajateljel õigesse vahesse ja telg kasvab. Sündmused on failist kaardid.json (tooriistad/avaandmed/ajaloomangud.py), joonistused failist ajatelg/pildid.js
{
let S, tase = 'koik', koht = 0, veab = null, KOHAD = {}, viimased = new Set(), NAIDE = []; const KEEL = document.documentElement.lang === 'en' ? 1 : 0, TAUST = ['#0d1236', '#2b3a74', '#f0b46a'], TASE = [['koik', 'Kõik ajad'], ['uus', 'Viimased 200 aastat']];
/** Kui kõrge joonis on (100 ühikut on ühe maja kõrgus): kõrged tornid peavad samasse ruumi mahtuma. */
const KORGUS = { kirik: 290, teletorn: 370, torn: 290, klaastorn: 226, elektrituulik: 295, kindlus: 240, linnus: 150, tuulik: 200, vabrik: 200, koda: 130, kask: 130 }, korgus = n => KORGUS[n] || 120;
/** Aasta nii lühidalt, et see mahub teljele: vanal ajal sajand, enne meie aega tuhanded. */
const aastal = q => q[0] < 0 ? `${nf(-Math.floor(q[0]))} ${KEEL ? 'BC' : 'eKr'}` : q[0] < 1000 ? q[1][KEEL] : String(Math.floor(q[0])), piisav = (a, b) => Math.abs(a - b) >= (Math.min(a, b) < 0 ? 400 : Math.min(a, b) < 1800 ? 30 : tase === 'uus' ? 4 : 8);
/** Kuus sündmust, mille aastad on üksteisest selgelt erinevad: esimene on teljel kohe alguses. */
function kuus() {
  const vahemikud = tase === 'uus' ? [[1827, 1900, 2], [1900, 1975, 2], [1975, 2100, 2]] : [[-1e5, 1600, 2], [1600, 1900, 2], [1900, 2100, 2]];
  for (let i = 0; i < 400; i++) { const V = vahemikud.flatMap(([a, b, n]) => sega(S.filter(q => q[0] >= a && q[0] < b && (i > 200 || !viimased.has(q)))).slice(0, n)); if (V.every((q, j) => V.every((z, k) => k <= j || piisav(q[0], z[0])))) return sega(V); } return sega(S).slice(0, 6);
}
/** Kaardid, mis on teljel juba paigas, ajalises järjekorras. */
const teljel = M => (M.olek === 'a' ? NAIDE : [M.Q.algus, ...M.Q.slice(0, M.olek === 'l' ? 5 : M.nr + (M.olek === 'v' ? 1 : 0))]).slice().sort((a, b) => a[0] - b[0]), oigeKoht = M => teljel(M).filter(q => q !== M.q && q[0] < M.q[0]).length;
function otsusta(M) { veab = null; const d = Math.abs(koht - teljel(M).filter(q => q[0] < M.q[0]).length); M.vasta(!d, koht, d ? d === 1 && M.nr > 1 ? .4 : 0 : 1); }
const pusti = r => MOB() || r.w < r.h * 1.1, pesa = (x, y, r, n) => piir(0, n - 1, Math.floor(pusti(r) ? (y - r.y) / (r.h / n) : (x - r.x) / (r.w / n)));
/** Kaart käib näpuga kaasas ja teised teevad ruumi. Ka puudutus viib kaardi sinna, kuhu puudutasid. */
function haara(x, y, f, M) { const r = vaba(), n = teljel(M).length + 1; if (f < 2) { veab = { x, y }; const k = pesa(x, y, r, n); if (k !== koht) { koht = k; loeKoht(M); } } else veab = null; }
/** Ütleb sõnadega, kus kaart praegu on: pärast mida ja enne mida. */
const kusOn = M => { const T = teljel(M), a = T[koht - 1], b = T[koht]; return a && b ? `Praegu ${aastal(a)} ja ${aastal(b)} vahel` : a ? `Praegu kõige hilisem, pärast ${aastal(a)}` : `Praegu kõige varasem, enne ${aastal(b)}`; }, loeKoht = M => { const e = $('kusonkaart'); if (e) e.textContent = kusOn(M); M.uuesti(); };
const libise = (M, v, siht) => { const k = lahene(KOHAD, v, siht, .2); if (Math.abs(k - siht) > .004) M.uuesti(); return k; };
function maastik(t, M) {
  taevas(t, ['#0b0f2d', '#26346f', '#8a5f86']); const y = H * (MOB() ? .5 : .66); for (const [v, d, k, f] of [['#232a5c', .1, .9, 0], ['#1b2150', .05, 1.6, 2]]) { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y - H * d - Math.sin(x / W * 5 * k + f) * H * .035 - Math.sin(x / W * 11 * k + f) * H * .012); c.lineTo(W, H); c.fill(); }
}
/** Lai vaade: telg on maapind, iga sündmuse kohal seisab selle ajastu pilt. */
function laialt(t, r, M, T) {
  const n = T.length + (M.olek === 'k' ? 1 : 0), w = r.w / n, y = r.y + r.h * .73, kohal = r.y + (M.olek === 'k' ? r.h * .24 : r.h * .05); c.fillStyle = '#131940'; c.fillRect(0, y, W, H - y); kast(r.x - 12, y - 3, r.w + 24, 6, 3, '#e9c46a');
  T.forEach((q, i) => {
    const s = M.olek === 'k' && i >= koht ? i + 1 : i, x = r.x + w * (libise(M, q[1][0] + q[2][0], s) + .5), uus = M.olek === 'v' && q === M.q, e = uus ? M.hoog(520, 120) : M.olek === 'a' && !rahulik.matches ? piir(0, 1, (t % 9000 - i * 700) / 500) * piir(0, 1, (8800 - t % 9000) / 400) : 1, p = Math.min(w * .8 / PILDID.lai(q[5]), (y - kohal) * .96 / korgus(q[5]), 1.5) * 100; if (e <= 0) return;
    PILDID.pane(q[5], x, y - 2, p * (e < 1 ? Math.max(.05, 1 + Math.sin(e * Math.PI) * .12) * e : 1), rahulik.matches ? 0 : t, 1); c.globalAlpha = e; const v = uus ? M.T[M.nr] ? OIGE : PAKUTUD : '#ffd99a'; mummu(x, y, 11, '#131940'); mummu(x, y, 7, v);
    const K = piir(17, 32, w * .17), [k, R] = mahutatud(q[2][KEEL], w - 18, r.y + r.h - y - K - 40, piir(14, 21, w * .105), 11); let K2 = K; while (K2 > 12 && laius(aastal(q), K2, 800) > w - 10) K2--; silt(aastal(q), x, y + 20 + K, { k: K2, p: 800, l: 0, v }); R.forEach((l, j) => silt(l, x, y + 30 + K + k * (1 + j * 1.2), { k, p: 650, l: 0, v: '#e7ecff' })); c.globalAlpha = 1;
  });
  if (M.olek !== 'k') return; const s = libise(M, 'uus', koht), x = veab ? piir(r.x + w * .4, r.x + r.w - w * .4, veab.x) : r.x + w * (s + .5), xs = r.x + w * (s + .5), b = Math.min(360, r.w * .5), [k, R] = mahutatud(M.q[2][KEEL], b - 40, 84, 26, 15), h = R.length * k * 1.16 + 34, X = piir(r.x, r.x + r.w - b, x - b / 2), Y = r.y + 6 + (rahulik.matches || veab ? 0 : Math.sin(t / 600) * 4); KOHAD.uusx = xs;
  c.setLineDash([3, 8]); c.lineCap = 'round'; c.strokeStyle = '#ffb27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(piir(X + 24, X + b - 24, x), Y + h); c.quadraticCurveTo(xs, Y + h + 30, xs, y - 20); c.stroke(); c.setLineDash([]); c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 22; kast(X, Y, b, h, 18, PAKUTUD); c.restore(); R.forEach((l, j) => silt(l, X + b / 2, Y + 17 + k * (.86 + j * 1.16), { k, p: 800, l: 0, v: '#2a1430' })); mummu(xs, y, 19, '#131940'); mummu(xs, y, 15, PAKUTUD); silt('?', xs, y + 7, { k: 21, p: 800, l: 0, v: '#2a1430' });
}
/** Kitsas vaade: telg jookseb ülevalt alla, kõige varasem on üleval. */
function pystiselt(t, r, M, T) {
  const n = T.length + (M.olek === 'k' ? 1 : 0), h = Math.min(r.h / n, 78), y0 = r.y + (r.h - h * n) / 2, tx = r.x + Math.min(96, r.w * .26), bx = tx + 18, bw = r.x + r.w - bx; kast(tx - 2.5, y0 + 4, 5, h * n - 8, 2.5, '#e9c46a');
  const rida = (q, s, v, e, kaes) => { const y = y0 + h * (s + .5), g = h - 7, [k, R] = mahutatud(q[2][KEEL], bw - 20 - (kaes ? 26 : h * .92), g - 6, kaes ? 17 : 15.5, 11); c.globalAlpha = e; kast(bx, y - g / 2, bw, g, 13, kaes ? PAKUTUD : 'rgba(16,22,58,.84)'); if (!kaes) servaga(bx, y - g / 2, bw, g, 13, v === '#ffd99a' ? 'rgba(223,230,245,.16)' : v, v === '#ffd99a' ? 1 : 2); R.forEach((l, j) => silt(l, bx + 12, y + k * (.36 + (j - (R.length - 1) / 2) * 1.14), { k, p: kaes ? 800 : 650, j: 'left', l: 0, v: kaes ? '#2a1430' : '#f3f6ff' }));
    if (kaes) { for (const d of [-1, 0, 1]) kast(bx + bw - 28, y + d * 6 - 1.5, 17, 3, 1.5, 'rgba(42,20,48,.6)'); mummu(tx, y, 13, '#131940'); mummu(tx, y, 10, PAKUTUD); silt('?', tx, y + 5, { k: 15, p: 800, l: 0, v: '#2a1430' }); } else { c.save(); c.beginPath(); c.roundRect(bx, y - g / 2, bw, g, 13); c.clip(); PILDID.pane(q[5], bx + bw - h * .46, y + g / 2 - 3, Math.min(h * .84 / PILDID.lai(q[5]), (g - 6) / korgus(q[5])) * 100 * e, rahulik.matches ? 0 : t, e); c.restore(); mummu(tx, y, 8, '#131940'); mummu(tx, y, 5.5, v); let K = 15; while (K > 9.5 && laius(aastal(q), K, 800) > tx - r.x - 12) K -= .5; silt(aastal(q), tx - 12, y + K * .36, { k: K, p: 800, j: 'right', l: 3, v }); } c.globalAlpha = 1; };
  T.forEach((q, i) => { const uus = M.olek === 'v' && q === M.q, e = uus ? M.hoog(460, 100) : M.olek === 'a' && !rahulik.matches ? piir(0, 1, (t % 9000 - i * 700) / 500) * piir(0, 1, (8800 - t % 9000) / 400) : 1; if (e > 0) rida(q, libise(M, q[1][0] + q[2][0], M.olek === 'k' && i >= koht ? i + 1 : i), uus ? M.T[M.nr] ? OIGE : PAKUTUD : '#ffd99a', e); });
  if (M.olek === 'k') { const s = libise(M, 'uus', koht); rida(M.q, veab ? piir(-.1, n - .9, (veab.y - y0) / h - .5) : s, '', 1, true); }
}
function joonista(t, r, M) { maastik(t, M); const T = teljel(M); (pusti(r) ? pystiselt : laialt)(t, r, M, T); }
manglaadija(async () => {
  S = await hangi('kaardid.json'); const naidis = () => { NAIDE = kuus().sort((a, b) => a[0] - b[0]); KOHAD = {}; }; naidis();
  const nihuta = (d, M) => { koht = piir(0, teljel(M).length, koht + d); loeKoht(M); for (const [n, k] of [['-1', 0], ['1', teljel(M).length]]) { const b = $('info').querySelector(`[data-nihe="${n}"]`); if (b) b.disabled = koht === k; } loeEtte(kusOn(M)); };
  mang({ taust: TAUST, lopupilt: true, elav: true, aeg: 25, uued: () => { const V = kuus(), Q = V.slice(1); Q.algus = V[0]; viimased = new Set(V); return Q; }, uus: M => { veab = null; if (!M.nr) KOHAD = {}; koht = Math.ceil((M.nr + 1) / 2); KOHAD.uus = koht; }, joonista, haara, osutab: () => true, ajaots: otsusta,
    tunnus: q => `a${q[0] < 0 ? 'e' : ''}${Math.round(Math.abs(q[0]) * 10)}`, algus: () => `<h2>Mis ajast on sündmused?</h2>${valik('t', TASE, tase, 'Mis ajast on sündmused', true)}`,
    klahv(e, M) { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (d) { nihuta(d, M); return true; } if (e.key === 'Enter') { otsusta(M); return true; } return false; },
    vota(d, M) { if (d.nihe) nihuta(+d.nihe, M); else if (d.vasta !== undefined) otsusta(M); else if (d.t && d.t !== tase) { tase = d.t; naidis(); M.avalehele(); } },
    kysi: M => ({ p: M.q[2][KEEL], a: 'Kuhu see ajateljel käib? Lohista kaart õigesse vahesse.', html: `<div class="mangnupud"><button type="button" class="nupp" data-vasta>Vasta</button></div><div class="mangnupud"><button type="button" class="nupp vaikne" data-nihe="-1"${koht ? '' : ' disabled'}>Varasemaks</button><button type="button" class="nupp vaikne" data-nihe="1"${koht < M.nr + 1 ? '' : ' disabled'}>Hilisemaks</button></div><p class="mut" id="kusonkaart">${kusOn(M)}</p>` }),
    vastus: M => ({ kys: M.q[2][KEEL], p: M.T[M.nr] ? 'Õige koht!' : 'Läks valesse vahesse', a: `${M.q[1][KEEL]}. ${M.q[3][KEEL]}`, leht: ['ajatelg', 'Ajatelg'] }), rida: q => [q[2][KEEL], `${q[1][KEEL]}.`, null] });
});
}
