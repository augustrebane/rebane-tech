// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu vähihaiget last oli viis aastat hiljem elus. Uuring ei uuene, arvud on siin: Paapsi jt 2020, BMC Cancer 20:30, tabel 3 (CC BY 4.0)
const PER = ['1970–1979', '1980–1989', '1990–1999', '2000–2009', '2010–2016'], KOKKU = 1628;
// tunnus: [nupu tekst, mis vähk, [[sajast elus, võimalik vahemik alates, kuni] iga ajavahemiku kohta]]
const T = {
  k: ['All cancers', 'cancer', [[23.8, 19.2, 28.6], [30, 25.4, 34.8], [52.5, 47.2, 57.5], [69.4, 63.3, 74.7], [73, 66.2, 78.7]]],
  v: ['Leukaemia', 'leukaemia', [[7.5, 3.5, 13.4], [19.6, 12.6, 27.6], [51.9, 42, 61], [71.6, 61.4, 79.5], [83.8, 72, 90.9]]],
  l: ['Lymphoma', 'lymphoma', [[44.8, 27.5, 60.6], [44.4, 25, 62.1], [60, 40.4, 74.9], [83.9, 51, 95.5], [90.2, 72.6, 96.7]]],
  a: ['Brain cancer', 'brain or spinal cord cancer', [[25.4, 12.7, 40.2], [22.4, 12.9, 33.6], [49.6, 38.4, 59.8], [59.8, 44.6, 72], [49.5, 32.4, 64.5]]],
};
let liik = 'k', nr = 4, riba, L; const arv = i => Math.round(T[liik][2][i][0]);
function naita() {
  const [, mis, V] = T[liik], [, a, b] = V[nr], teine = nr ? 0 : 4; $('pealkiri').textContent = `${arv(nr)} in 100 children were alive five years after a cancer diagnosis`; $('alapealkiri').textContent = `Children in Estonia aged 0–14 who were diagnosed with ${mis} in ${PER[nr]}. In ${PER[teine]} it was ${arv(teine)} in 100.`;
  sisuks(`${valik('l', Object.entries(T).map(([k, q]) => [k, q[0]]), liik, 'Type of cancer')}<h2>How many in 100 were alive five years later? <small>By time of diagnosis</small></h2>${tulbaread(V.map((q, i) => [q[0], PER[i], arv(i), i]), 'p', nr)}${faktid([['The true number is probably', `${Math.round(a)}–${Math.round(b)} in 100`], ['Children with cancer, 1970–2016', nf(KOKKU)]])}<h2>What has changed?</h2><p>According to the authors, cancer is now found more accurately and treatment is better. European treatment plans reached Estonia in 1991 and 1992, and bone marrow transplants from a brother or sister in 1995.</p>${liik === 'k' ? '<p>In Europe, about 78 children in 100 survived on average in 2000–2007. In Estonia the figure for 2000–2009 was 69.</p>' : ''}${liik === 'a' ? '<p>Only malignant tumours are counted here. There is no sign of improvement in recent years, but part of the change may come from a new way of classifying tumours.</p>' : ''}`);
  L?.nimi(`A hundred children. In ${PER[nr]}, ${arv(nr)} were alive five years later.`); L?.uuesti();
}
const seis = {}; let pildid, suur;
/** Üks laps kõrgusega `h`: tüdruk või poiss, elus või tühi kuju. Pilt on 1,2 korda kõrgem kui laps. */
function kuju(tyd, elus, h) {
  const D = Math.min(2, devicePixelRatio || 1), C = document.createElement('canvas'), g = (C.width = Math.ceil(h * .9 * D), C.height = Math.ceil(h * 1.2 * D), C.getContext('2d')); g.scale(D, D); g.translate(h * .45, h * .55);
  const keha = !elus ? '#2c3168' : tyd ? '#ff9a5c' : '#8ea3e6', nagu = elus ? '#ffe0c4' : '#2c3168', juus = tyd ? '#a65a36' : '#5b4a6e', p = v => { g.fillStyle = v; g.fill(); if (!elus) { g.strokeStyle = 'rgba(195,205,234,.42)'; g.lineWidth = Math.max(.8, h * .018); g.stroke(); } }, ring = (x, y, r, v, a = 0, b = 7) => { g.beginPath(); g.arc(h * x, h * y, h * r, a, b); p(v); };
  g.beginPath(); if (tyd) { g.moveTo(-h * .075, -h * .12); g.lineTo(h * .075, -h * .12); g.lineTo(h * .2, h * .24); g.lineTo(-h * .2, h * .24); } else g.roundRect(-h * .13, -h * .13, h * .26, h * .38, h * .07); g.closePath(); p(keha); for (const e of [-1, 1]) { g.beginPath(); g.roundRect(e * h * .07 - h * .04, h * .24, h * .08, h * .22, h * .03); p(tyd ? nagu : keha); }
  ring(0, -.27, .155, nagu); if (!elus) return C; ring(0, -.285, .165, juus, Math.PI * (tyd ? .92 : 1.02), Math.PI * (tyd ? 2.08 : 1.98)); if (tyd) for (const e of [-1, 1]) ring(e * .17, -.24, .055, juus); for (const e of [-1, 1]) ring(e * .055, -.25, .016, '#4a3348'); return C;
}
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a']); const r = vaba(), n = arv(nr), [h, nx] = (r.h > 480 ? [10] : [10, 20]).map(k => [Math.min(r.h / (100 / k) * .98, r.w / k * 1.9), k]).reduce((a, b) => b[0] > a[0] ? b : a), ny = 100 / nx, w = Math.min(r.w / nx, h * .96), k = Math.min(r.h / ny, h * 1.32), x0 = r.x + (r.w - w * nx) / 2, y0 = r.y + (r.h - k * ny) / 2, s = h * .96; if (suur !== s) { suur = s; pildid = [0, 1].map(e => [0, 1].map(j => kuju(j, e, s))); }
  for (let i = 0; i < 100; i++) { const u = lahene(seis, i, +(i < n), .1), rida = i / nx | 0, x = x0 + w * (i % nx + .5), y = y0 + k * (rida + .5), j = +((i * 5 + rida * 3) % 7 % 2 === 0), pane = (e, a) => { if (a > .01) { c.globalAlpha = a; c.drawImage(pildid[e][j], x - s * .45, y - s * .55, s * .9, s * 1.2); c.globalAlpha = 1; } }; if (u > .05) hele(x, y + s * .05, s * .62, j ? '#ff9a5c' : '#8ea3e6', .16 * u); pane(0, 1 - u); pane(1, u); }
}
L = lava(joonista); riba = ajariba({ min: 0, max: 4, v: nr, nimi: 'Period', tekst: v => PER[v], margid: PER.map((p, i) => [i, p.slice(0, 4)]), mangi: .8, muutus: v => { nr = v; naita(); } }); naita();
$('info').onclick = e => { const b = e.target.closest('[data-l]'), p = e.target.closest('[data-p]'); if (b) { liik = b.dataset.l; naita(); } if (p) riba.sea(+p.dataset.p); };
