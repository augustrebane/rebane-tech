// Maamärkide joonised lehe „Vaade" täisekraanile: iga mast, torn, linn ja saar oma kujuga. Kõrgus on punktides, alus on punktis (0, 0) ja üles on miinus.
// Kujud on lihtsustatud ja tegelikust palju suuremad. Joonis tehakse üks kord valmis ja edaspidi ainult pannakse pildile (pilt.js).
const Kujud = (() => {
  const VALGE = '#eceae2', PUNANE = '#c2402c', HALL = '#9298a1', TUME = '#5c636f', KATUS = '#b4553c', VASK = '#5a9a86', KUUSK = '#2f5b3c', KUUSK2 = '#3f7048', LIIV = '#d8c49a', KIVI = '#b9b3a4', VESI = '#5d9cc4';
  const juhus = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
  let c, tuled, aknad;
  const kast = (x, y, w, h, v) => { c.fillStyle = v; c.fillRect(x, y - h, w, h); }, kuju = (v, ...P) => { c.fillStyle = v; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); }, joon = (v, w, ...P) => { c.strokeStyle = v; c.lineWidth = w; c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  /** Punase ja valgega triibuline ahenev post kõrguselt `a` kõrgusele `b`. */
  const triibud = (x, a, b, w0, w1, n) => { for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, u = w0 + (w1 - w0) * p, v = w0 + (w1 - w0) * q; kuju((n - i) % 2 ? PUNANE : VALGE, [x - u / 2, -a - (b - a) * p], [x + u / 2, -a - (b - a) * p], [x + v / 2, -a - (b - a) * q - .4], [x - v / 2, -a - (b - a) * q - .4]); } };
  const kuusk = (x, y, h, v) => kuju(v, [x - h * .27, y], [x, y - h], [x + h * .27, y]);
  /** Metsatukk: kuused reas, keskel kõrgemad (`kaar` on künka kõrgus). */
  const mets = (w, h, kaar, r, y = 0) => { for (const [v, m] of [[KUUSK2, 1], [KUUSK, .82]]) for (let x = -w / 2; x < w / 2; x += h * .27) { const k = Math.cos(x / w * Math.PI) ** .8 || 0; kuusk(x + r() * h * .2, y + 1, kaar * k + h * m * (.5 + r() * .62), v); } };
  /** Hoone aknad süttivad pimedas: osa neist jääb pimedaks. */
  const aknaread = (x, y, w, h, r, s = 3.2) => { for (let i = x + s * .55; i < x + w - s * .5; i += s) for (let j = y - h + s * .7; j < y - s * .5; j += s * 1.15) if (r() < .5) aknad.push([i, j, s * .36, s * .5, r() < .8 ? '#ffd58a' : '#fff0cf']); };
  const viil = (x, w, h, r) => { kast(x, 0, w, h * .55, [VALGE, '#dcc9a5', '#c9d0d4', '#e3d7c6'][Math.floor(r() * 4)]); kuju([KATUS, '#9c4a36', '#6a5a55'][Math.floor(r() * 3)], [x - w * .07, -h * .55 + .3], [x + w / 2, -h], [x + w * 1.07, -h * .55 + .3]); aknaread(x, 0, w, h * .5, r); };
  const maja = (x, w, h, r) => { kast(x, 0, w, h, ['#c3c8cf', '#d5cfc3', '#aeb7c2', '#cfd6dc'][Math.floor(r() * 4)]); kast(x + w * .66, 0, w * .34, h, 'rgba(30,40,70,.13)'); aknaread(x, 0, w, h, r); };
  const torn = (x, w, h, v, r) => { kast(x - w / 2, 0, w, h * .5, VALGE); aknaread(x - w / 2, 0, w, h * .42, r, 3.6); kuju(v, [x - w * .62, -h * .5 + .3], [x, -h], [x + w * .62, -h * .5 + .3]); };
  function linn(H, tase, r) { // suurem linn on laiem, selles on ka kõrgeid maju ja mitu kirikutorni
    const w = H * [0, 2.5, 3, 3.3, 3.5][tase], f = q => 1 - (q / (w / 2)) ** 2 * .55;
    for (let x = -w / 2; x < w / 2 - H * .1;) { const b = H * (.16 + r() * .14), h = H * (tase > 2 ? .62 : .5) * f(x) * (.6 + r() * .5); r() < (tase > 1 ? .75 : .4) ? maja(x, b, h, r) : viil(x, b * 1.5, h * .9, r); x += b * 1.12; }
    if (tase > 3) for (const [x, h] of [[.12, .96], [.2, .84], [.28, .92], [.35, .7]]) maja(x * w, H * .17, H * h, r);
    torn(-w * .13, H * .17, H * (tase > 2 ? .9 : 1), tase > 2 ? VASK : '#6b5a58', r); if (tase > 2) torn(-w * .26, H * .14, H * .74, KATUS, r);
    for (let x = -w * .52; x < w * .5; x += H * .19) r() < .45 && kuusk(x, 1, H * (.18 + r() * .14), KUUSK); for (let x = -w * .45; x < w * .45; x += H * .3) viil(x + r() * H * .12, H * .22, H * (.2 + r() * .1), r);
  }
  const jaam = (H, K, r) => { kast(-H * .52, 0, H * .3, H * .15, '#c9c3b8'); kast(-H * .24, 0, H * .5, H * .24, '#aeb4bb'); kast(-H * .24, 0, H * .17, H * .31, '#c4cad0'); aknaread(-H * .5, 0, H * .74, H * .13, r, 4); for (const [x, k, w] of K) { triibud(x * H, 0, H * k, H * w, H * w * .62, 9); for (const q of [1, .55]) tuled.push([x * H, -H * k * q]); } kast(H * .2, 0, H * .34, H * .11, '#d3cdc2'); };
  const J = {
    vant(H) { for (const [k, x] of [[.96, .36], [.68, .3], [.4, .2]]) for (const s of [-1, 1]) joon('rgba(170,178,196,.6)', .7, [0, -H * k], [s * H * x, 0]); triibud(0, 0, H * .94, H * .036, H * .036, 9); joon(HALL, 1.1, [0, -H * .94], [0, -H]); for (const k of [.98, .64, .32]) tuled.push([0, -H * k]); },
    vore(H) { // eraldi seisev võretorn: jalad lähevad alt laiaks
      const L = q => H * (.012 + .125 * Math.max(0, 1 - q / .8) ** 1.45), n = 11; for (let i = 0; i < n; i++) { const p = i / n * .8, q = (i + 1) / n * .8, v = i % 4 < 2 ? PUNANE : VALGE; for (const s of [-1, 1]) { joon(v, 1.7, [s * L(p), -p * H], [s * L(q), -q * H]); joon(v, .8, [s * L(p), -p * H], [-s * L(q), -q * H]); } joon(v, .9, [-L(q), -q * H], [L(q), -q * H]); }
      triibud(0, H * .8, H, H * .024, H * .014, 3); for (const k of [1, .8, .42]) tuled.push([0, -H * k]); },
    teletorn(H) { kuju(HALL, [-H * .034, 0], [H * .034, 0], [H * .019, -H * .53], [-H * .019, -H * .53]); kuju('#7f858f', [-H * .02, -H * .5], [H * .02, -H * .5], [H * .06, -H * .555], [-H * .06, -H * .555]); kast(-H * .064, -H * .555, H * .128, H * .014, TUME); kast(-H * .05, -H * .569, H * .1, H * .022, '#8a909a'); kast(-H * .03, -H * .591, H * .06, H * .03, TUME); triibud(0, H * .62, H, H * .024, H * .008, 7); kast(-H * .08, 0, H * .16, H * .03, '#c4cad0'); for (let x = -.05; x < .05; x += .019) aknad.push([x * H, -H * .566, H * .009, H * .008, '#ffe2a6']); for (const k of [1, .82, .62]) tuled.push([0, -H * k]); },
    iru(H, r) { jaam(H, [[.03, 1, .062]], r); kuju('#b5b9bc', [H * .22, 0], [H * .52, 0], [H * .465, -H * .36], [H * .275, -H * .36]); },
    eesti(H, r) { jaam(H, [[-.16, .97, .055], [.09, 1, .055]], r); }, balti(H, r) { jaam(H, [[-.3, .82, .05], [-.13, .83, .05], [.04, .84, .05], [.2, 1, .055]], r); },
    kirik(H, r) { for (let x = -.34; x < .4; x += .15) viil(x * H, H * .16, H * (.13 + r() * .06), r); kast(H * .06, 0, H * .26, H * .19, '#ddd8cc'); kuju(VASK, [H * .04, -H * .185], [H * .1, -H * .27], [H * .3, -H * .27], [H * .34, -H * .185]); kast(-H * .09, 0, H * .17, H * .44, VALGE); kast(H * .03, 0, H * .05, H * .44, 'rgba(60,60,80,.14)'); for (const x of [-.05, 0, .045]) c.fillStyle = TUME, c.fillRect(x * H - .8, -H * .4, 1.7, H * .055); for (const x of [-.085, .075]) kuju(VASK, [x * H - 1.5, -H * .435], [x * H, -H * .54], [x * H + 1.5, -H * .435]); kuju('#7a5a4b', [-H * .085, -H * .435], [H * .075, -H * .435], [H * .018, -H * .72], [-H * .028, -H * .72]); kuju(VASK, [-H * .03, -H * .715], [H * .02, -H * .715], [-H * .005, -H]); },
    kopu(H) { kuju(VALGE, [-H * .5, 0], [H * .5, 0], [H * .17, -H * .87], [-H * .17, -H * .87]); kuju('rgba(80,90,120,.22)', [H * .08, 0], [H * .5, 0], [H * .17, -H * .87], [H * .05, -H * .87]); kuju('rgba(80,90,120,.12)', [-H * .2, 0], [-H * .03, 0], [0, -H * .6]); kast(-H * .19, -H * .865, H * .38, H * .03, KATUS); kast(-H * .07, -H * .89, H * .14, H * .06, PUNANE); kuju(PUNANE, [-H * .08, -H * .945], [H * .08, -H * .945], [0, -H]); aknad.push([-H * .045, -H * .945, H * .09, H * .045, '#fff3c4']); tuled.push([0, -H * .92, 1]); },
    pakri(H) { kast(-H * .13, 0, H * .26, H * .12, '#a83b2b'); kuju('#c9472f', [-H * .1, -H * .11], [H * .1, -H * .11], [H * .075, -H * .8], [-H * .075, -H * .8]); kuju('rgba(60,10,20,.18)', [H * .02, -H * .11], [H * .1, -H * .11], [H * .075, -H * .8], [H * .02, -H * .8]); kast(-H * .1, -H * .8, H * .2, H * .035, '#a83b2b'); kast(-H * .065, -H * .835, H * .13, H * .1, '#cfe0dd'); c.fillStyle = '#4d6b66'; c.beginPath(); c.arc(0, -H * .93, H * .07, Math.PI, 0); c.fill(); joon('#4d6b66', 1, [0, -H * .98], [0, -H]); tuled.push([0, -H * .885, 1]); },
    sorve(H) { kuju('#30343d', [-H * .085, 0], [H * .085, 0], [H * .05, -H * .86], [-H * .05, -H * .86]); kuju(VALGE, [-H * .085, 0], [H * .085, 0], [H * .0705, -H * .36], [-H * .0705, -H * .36]); kast(-H * .075, -H * .86, H * .15, H * .025, '#30343d'); kast(-H * .045, -H * .885, H * .09, H * .065, '#cfe0dd'); kuju('#30343d', [-H * .055, -H * .945], [H * .055, -H * .945], [0, -H]); tuled.push([0, -H * .915, 1]); },
    munamagi(H, r) { mets(H * 2.6, H * .34, H * .26, r); kast(-H * .13, 0, H * .26, H * .88, VALGE); kast(H * .04, 0, H * .09, H * .88, 'rgba(70,80,110,.18)'); kast(-H * .16, -H * .86, H * .32, H * .05, '#d9d6cc'); kast(-H * .08, -H * .91, H * .16, H * .07, VALGE); aknaread(-H * .12, -H * .3, H * .24, H * .5, r, 4.4); joon(HALL, 1, [0, -H * .97], [0, -H * 1.08]); mets(H * 2.2, H * .24, H * .05, r); },
    magi(H, r) { mets(H * 4.4, H * .42, H * .62, r); },
    saar(H, r) { const w = H * 6.4; c.fillStyle = VESI; c.beginPath(); c.ellipse(0, 1, w * .6, H * .2, 0, 0, 7); c.fill(); mets(w * .86, H * .62, H * .3, r, -1); c.fillStyle = LIIV; c.beginPath(); c.ellipse(0, -1, w * .47, H * .09, 0, 0, 7); c.fill(); for (let i = 0; i < 7; i++) joon('rgba(255,255,255,.45)', 1, [(r() - .5) * w, H * .12 * r()], [(r() - .5) * w * .2 + (r() - .5) * w * .7, H * .12 * r()]); },
    rannik(H, r) { const w = H * 6.4; c.fillStyle = VESI; c.beginPath(); c.ellipse(0, 1, w * .58, H * .2, 0, 0, 7); c.fill(); mets(w * .9, H * .5, H * .12, r, -H * .26); const P = [[-w * .47, 1]]; for (let i = 0; i <= 14; i++) P.push([-w * .46 + w * .92 * i / 14, -H * (.2 + r() * .14)]); P.push([w * .47, 1]); kuju(KIVI, ...P); joon('rgba(90,80,70,.4)', 1, [-w * .44, -H * .1], [w * .44, -H * .1]); },
    jarv(H, r) { const w = H * 7; c.fillStyle = VESI; c.beginPath(); c.ellipse(0, -H * .2, w / 2, H * .3, 0, 0, 7); c.fill(); for (let i = 0; i < 11; i++) { const y = -H * (.02 + r() * .36), x = (r() - .5) * w * .7, b = w * (.04 + r() * .1); joon('rgba(255,255,255,.6)', 1.1, [x - b, y], [x + b, y]); } },
  };
  for (let i = 1; i < 5; i++) J[`linn${i}`] = (H, r) => linn(H, i, r);
  J.korged = (H, r) => { for (const [x, h, w] of [[-.95, .5, .3], [-.6, .72, .24], [-.32, 1, .24], [-.04, .86, .26], [.26, .94, .22], [.52, .66, .3], [.86, .44, .26]]) { maja(x * H, w * H, h * H, r); if (h > .8) tuled.push([(x + w / 2) * H, -h * H]); } };
  const LAIUS = { vant: .8, vore: .4, teletorn: .3, iru: 1.2, eesti: 1.2, balti: 1.2, kirik: .95, kopu: 1.1, pakri: .4, sorve: .4, munamagi: 2.9, magi: 5, saar: 8, rannik: 7.8, jarv: 7.4, linn1: 2.9, linn2: 3.4, linn3: 3.7, linn4: 4, korged: 2.4 }, varu = new Map();
  return {
    /** Mõõdud enne joonistamist: kui lai joonis on ja kui laialt peab nimi eemale hoidma. */
    laius: (n, H) => LAIUS[n] * H,
    /** Valmis joonis. `oo` 0–1 on pimedus, `udu` [värv, osa] kauguse hägu, `seeme` teeb linnad erinevaks. */
    joonis(n, H, oo, udu, seeme, D) {
      const votmeks = [n, H, Math.round(oo * 12), udu[0], Math.round(udu[1] * 20), seeme, D].join(); if (varu.has(votmeks)) return varu.get(votmeks); if (varu.size > 90) varu.clear();
      const w = Math.ceil(LAIUS[n] * H) + 8, h = Math.ceil(H * 1.1) + 14, C = document.createElement('canvas'), r = juhus(seeme * 7919 + 13); C.width = w * D; C.height = h * D; c = C.getContext('2d'); c.setTransform(D, 0, 0, D, w / 2 * D, (h - 10) * D); tuled = []; aknad = []; c.lineCap = 'round'; for (let i = 0; i < 5; i++) r(); J[n](H, r);
      c.globalCompositeOperation = 'source-atop'; const kata = (v, a) => { c.globalAlpha = a; c.fillStyle = v; c.fillRect(-w, -h, w * 2, h * 2); c.globalAlpha = 1; }; kata(udu[0], udu[1]); kata('#0c1338', oo * .74); c.globalCompositeOperation = 'source-over';
      if (oo > .25) for (const [x, y, a, b, v] of aknad) { c.globalAlpha = Math.min(1, oo * 1.1) * (1 - udu[1] * .5); c.fillStyle = v; c.fillRect(x, y, a, b); } c.globalAlpha = 1;
      const v = { C, w, h, alla: 10, tuled: [...tuled] }; varu.set(votmeks, v); return v;
    }
  };
})();
