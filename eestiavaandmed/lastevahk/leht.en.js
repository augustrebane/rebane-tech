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
const seis = {}, TAUST = {}, NX = 20, NY = 5; let pildid, suur;
/** Liikumatu taust eraldi lõuendil: uue joonistame siis, kui lõuend või vaba ruum on muutunud. Kuni paneeli lohistatakse, venitame vana pilti. */
function taustaks(f) {
  const s = c.canvas.width / W, r = vaba(), v = [c.canvas.width, c.canvas.height, r.x, r.y, r.w, r.h].map(Math.round).join(), t = performance.now(); if (TAUST.v !== v) {
    if (TAUST.siht !== v) { TAUST.siht = v; TAUST.t = t; clearTimeout(TAUST.aeg); TAUST.aeg = setTimeout(() => L?.uuesti(), 150); } if (MOB() && TAUST.C?.width === c.canvas.width && TAUST.C.height === c.canvas.height && t - TAUST.t < 140) { const k = r.h / TAUST.h; c.drawImage(TAUST.C, 0, r.y * (1 - k), W, H * k); return; }
    const C = TAUST.C ||= document.createElement('canvas'), lava0 = c; C.width = c.canvas.width; C.height = c.canvas.height; c = C.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); f(r); c = lava0; TAUST.v = v; TAUST.h = r.h;
  }
  c.drawImage(TAUST.C, 0, 0, W, H);
}
/** Lapsed seisavad nõlval viies reas, `k` on rida eest taha: kaugemal on lapsed väiksemad. Annab rea suuruse ja jalgade koha, `u` on -1 … 1 vasakult paremale. */
function nolv(r = vaba()) {
  const z = k => 1 - k * .062, koik = [0, 1, 2, 3, 4].reduce((a, k) => a + z(k), 0), w = r.w / (NX + .5), kaar = Math.min(r.w * .045, r.h * .09), h = Math.min(w * 2.16, (r.h * .97 - kaar) / (koik + .1)), y = [r.y + r.h - kaar - h * .04]; for (let k = 1; k <= NY; k++) y.push(y[k - 1] - h * z(k) * 1.02);
  return { r, h, kaar, z, x: (i, k) => r.x + r.w / 2 + (i - (NX - 1) / 2 + (k % 2 ? .25 : -.25)) * w * z(k), y: (k, u) => y[k] + kaar * u * u, tipp: y[NY] + h * .42 };
}
/** Koit mäe taga: taevas, kauged künkad ja lagendik, kus on niidetud kaared ja väikesed õied. */
function koit() {
  const N = nolv(), { r, tipp, kaar } = N, X = r.x + r.w / 2, pool = r.w / 2, R = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, varvid = (y0, y1, ...V) => { const G = c.createLinearGradient(0, y0, 0, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
  c.fillStyle = varvid(0, tipp + kaar, '#171a4d', '#353277', '#6a4b8c', '#b56f8f', '#f0a07f', '#ffd0a0'); c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (const [x, y, q] of TAHED) { const a = .6 - y; if (a > 0) { c.globalAlpha = a * .9; c.beginPath(); c.arc(x * W, y * tipp, q * .8, 0, 7); c.fill(); } } c.globalAlpha = 1;
  hele(X, tipp + kaar * .2, pool * .95, '#ffdca8', .62); hele(X, tipp, pool * .3, '#fff3d4', .9); R('#fff4d8', () => c.arc(X, tipp + 2, Math.max(16, r.h * .05), 0, 7));
  for (const [dy, a, s, v] of [[.16, .05, 2.1, '#a5688f'], [.09, .035, 3.3, '#7d5688'], [.03, .03, 1.5, '#5b4a80']]) R(v, () => { c.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, tipp + kaar * .5 - r.h * (dy * .55 + a * Math.sin(x / r.w * s * 3.1 + s * 5) * .8 + a * .3 * Math.sin(x / r.w * 11 + s))); c.lineTo(W, H); });
  // mäekülg: üks kaar iga rea all, eestpoolt tumedam
  const magi = (y, v) => R(v, () => { c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = (x - X) / pool; c.lineTo(x, y + kaar * u * u); } c.lineTo(W, H); }); magi(tipp, varvid(tipp, r.y + r.h, '#8a7c8c', '#56688a', '#33507a', '#243a68')); for (let k = NY - 1; k >= 0; k--) magi(N.y(k, 0) + N.h * N.z(k) * .05, `rgba(18,26,74,${.1 + .02 * k})`);
  c.save(); c.globalCompositeOperation = 'lighter'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = (x - X) / pool; c.lineTo(x, tipp + kaar * u * u); } c.lineTo(W, H); c.clip(); c.translate(X, tipp); c.scale(1, .42); hele(0, 0, pool * 1.05, '#ffb27a', .34); c.restore();
  let s = 5; const j = () => (s = s * 16807 % 2147483647) / 2147483647, n = Math.round(W * H / 9000); for (let i = 0; i < n; i++) { const x = j() * W, u = (x - X) / pool, a = Math.sqrt(j()), y = tipp + 8 + kaar * u * u + a * (H - tipp); c.globalAlpha = .12 + .3 * a * j(); R(['#ffe0b0', '#ffc7c0', '#dfe2ff'][i % 3], () => c.arc(x, y, (.5 + a) * Math.max(.7, N.h * .013), 0, 7)); } c.globalAlpha = 1;
}
/** Üks laps kõrgusega `h`: tüdruk või poiss, elus või hele valgusest kuju. `v` on riiete värv. Pilt on 1,2 korda kõrgem kui laps, jalad on kõrgusel .9. */
function kuju(tyd, elus, h, v = '#ffffff') {
  const D = Math.min(2, devicePixelRatio || 1), C = document.createElement('canvas'), g = (C.width = Math.ceil(h * .9 * D), C.height = Math.ceil(h * 1.2 * D), C.getContext('2d')); g.scale(D, D); g.translate(h * .45, h * .55);
  const nagu = '#ffdcc0', juus = tyd ? '#a0573a' : '#5b4560', p = q => { g.fillStyle = elus ? q : '#fff'; g.fill(); }, ring = (x, y, r, q, a = 0, b = 7) => { g.beginPath(); g.arc(h * x, h * y, h * r, a, b); p(q); }, pulk = (x, y, w, k, r, q, a = 0) => { g.save(); g.translate(h * x, h * y); g.rotate(a); g.beginPath(); g.roundRect(-h * w / 2, 0, h * w, h * k, h * r); p(q); g.restore(); };
  if (elus) { const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, 'rgba(14,18,58,.5)'); G.addColorStop(1, 'rgba(14,18,58,0)'); g.save(); g.translate(h * .02, h * .475); g.scale(h * .27, h * .06); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }
  for (const e of [-1, 1]) { pulk(e * .065, .2, .075, .27, .03, tyd ? nagu : segu(v, '#232a63', .45)); pulk(e * .072, .435, .095, .045, .02, '#4a3a5e'); pulk(e * (tyd ? .085 : .125), -.1, .065, .27, .03, tyd ? nagu : v, e * (tyd ? -.5 : -.16)); }
  g.beginPath(); if (tyd) { g.moveTo(-h * .08, -h * .13); g.quadraticCurveTo(0, -h * .16, h * .08, -h * .13); g.quadraticCurveTo(h * .11, h * .06, h * .2, h * .24); g.quadraticCurveTo(0, h * .29, -h * .2, h * .24); g.quadraticCurveTo(-h * .11, h * .06, -h * .08, -h * .13); } else g.roundRect(-h * .125, -h * .13, h * .25, h * .37, h * .07); p(v);
  if (tyd) for (const e of [-1, 1]) ring(e * .165, -.235, .062, juus); ring(0, -.27, .155, nagu); ring(0, -.29, .165, juus, Math.PI * (tyd ? .95 : 1.02), Math.PI * (tyd ? 2.05 : 1.98));
  if (elus) { for (const e of [-1, 1]) { ring(e * .057, -.245, .0155, '#4a3348'); ring(e * .088, -.2, .024, 'rgba(240,130,110,.4)'); } g.strokeStyle = '#a8604e'; g.lineWidth = h * .013; g.lineCap = 'round'; g.beginPath(); g.arc(0, -h * .222, h * .034, .35, 2.8); g.stroke(); const G = g.createLinearGradient(0, -h * .46, 0, h * .46); G.addColorStop(0, 'rgba(255,214,150,.5)'); G.addColorStop(.16, 'rgba(255,220,170,0)'); G.addColorStop(.5, 'rgba(40,30,90,0)'); G.addColorStop(1, 'rgba(40,30,90,.3)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = G; g.fillRect(-h, -h, 2 * h, 2 * h); return C; }
  // tühi koht: ühevärviline hele kuju, mis paistab läbi
  const V = document.createElement('canvas'), q = (V.width = C.width, V.height = C.height, V.getContext('2d')), d = Math.max(.6, h * .009) * D; q.globalAlpha = .6; for (let i = 0; i < 12; i++) q.drawImage(C, Math.cos(i * .5236) * d, Math.sin(i * .5236) * d); q.globalCompositeOperation = 'destination-out'; q.globalAlpha = 1; q.drawImage(C, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = .34; q.drawImage(C, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff0dc'; q.fillRect(0, 0, V.width, V.height); return V;
}
/** Eespool seisavad lapsed, kes jäid ellu, tagapool koidu ees on nende kohad, kes ei jäänud. Mida rohkem lapsi jäi ellu, seda heledam on koit. */
function joonista(t) {
  taustaks(koit); const N = nolv(), { r, h } = N, n = arv(nr), koidik = lahene(seis, 'koit', n / 100, .06); c.fillStyle = `rgba(12,14,52,${piir(0, .5, .62 - koidik * .8)})`; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, N.tipp, r.w * .3, '#ffe2b0', (.08 + .3 * koidik) * (1 + .1 * Math.sin(t / 2400)));
  const q = Math.ceil(h / 12) * 12; if (suur !== q) { suur = q; pildid = [[kuju(0, 0, q), ...['#8ea3e6', '#6fa3cf'].map(v => kuju(0, 1, q, v))], [kuju(1, 0, q), ...['#ff9a5c', '#f0837a'].map(v => kuju(1, 1, q, v))]]; }
  for (let i = 99; i >= 0; i--) { const u = lahene(seis, i, +(i < n), .07), k = i / NX | 0, a = i % NX, s = h * N.z(k), x = N.x(a, k), y = N.y(k, (x - r.x - r.w / 2) / (r.w / 2)), j = +((i * 5 + k * 3) % 7 % 2 === 0), pane = (C, q) => { if (q > .01) { c.globalAlpha = q; c.drawImage(C, x - s * .45, y - s * 1.03, s * .9, s * 1.2); c.globalAlpha = 1; } }; pane(pildid[j][0], 1 - u); pane(pildid[j][1 + (i * 3 + k) % 5 % 2], u); }
  c.fillStyle = '#fff3d8'; for (let i = 0; i < 26; i++) { const [a, b, q] = TAHED[i * 3], f = (b + t / 9e4 * (.6 + q * .4)) % 1, x = r.x + (a + .02 * Math.sin(t / 5200 + i)) * r.w; c.globalAlpha = .5 * Math.sin(Math.PI * f); c.beginPath(); c.arc(x, r.y + r.h * (1 - f * .9), (.7 + q) * Math.max(.7, h * .014), 0, 7); c.fill(); } c.globalAlpha = 1;
}
L = lava(joonista); riba = ajariba({ min: 0, max: 4, v: nr, nimi: 'Period', tekst: v => PER[v], margid: PER.map((p, i) => [i, p.slice(0, 4)]), mangi: .8, muutus: v => { nr = v; naita(); } }); naita();
$('info').onclick = e => { const b = e.target.closest('[data-l]'), p = e.target.closest('[data-p]'); if (b) { liik = b.dataset.l; naita(); } if (p) riba.sea(+p.dataset.p); };
