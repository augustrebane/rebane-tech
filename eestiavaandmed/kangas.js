/* Esilehe päis: rebane istub kudumil, mille iga triip on ühe aasta keskmine õhutemperatuur valitud koha lähimas ilmajaamas (ilmalugu.js). Kui kohta pole valitud, siis Eesti ilmajaamade keskmine. Jaam leitakse brauseris, koht seadmest välja ei lähe. */
const Kudum = { koht() {} };
(() => {
  const L = ILMALUGU, ALGUS = L.algus, N = L.eesti.length, LOPP = ALGUS + N - 1; let ILM, KESK, jaam;
  const pea = document.querySelector('.avataevas.kootud'), k = document.getElementById('kangas'), reb = pea?.querySelector(':scope > .reb'); if (!k?.getContext || !reb) return;
  const en = document.documentElement.lang === 'en', vaikne = matchMedia('(prefers-reduced-motion: reduce)'), c = k.getContext('2d'), piir = (a, b, x) => Math.min(b, Math.max(a, x)), PI = Math.PI;
  const juhus = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* Enne aastat L.amet ja jaama lünkades on arv meie arvutus, seda näitab sõna „umbes" */
  const umbes = i => ALGUS + i < L.amet || !!jaam?.u.includes(ALGUS + i), kraad = i => (umbes(i) ? (en ? 'about ' : 'umbes ') : '') + (ILM[i] / 10).toFixed(1).replace('.', en ? '.' : ',') + ' °C';
  const margil = k.insertAdjacentElement('afterend', Object.assign(document.createElement('div'), { className: 'kangasilt' })); margil.setAttribute('aria-hidden', true); let laius = 0; /* silt on rebasest eespool */
  const jutt = pea?.querySelector('.kangajutt'), lahim = k => k?.x && k?.y ? L.jaamad.reduce((a, b) => Math.hypot(a.x - k.x, a.y - k.y) <= Math.hypot(b.x - k.x, b.y - k.y) ? a : b) : null;
  const ilm = j => { jaam = j; ILM = j ? j.t : L.eesti; const n = ILM.slice(1961 - ALGUS, 1991 - ALGUS); KESK = n.reduce((a, b) => a + b, 0) / n.length; jutt.innerHTML = (en ? 'Average yearly temperature: ' : 'Iga triip on aasta keskmine temperatuur: ') + `<b>${j ? j.n : en ? 'Estonia' : 'Eesti'}</b>`; };
  /* Temperatuur värviks jaama aastate 1961–1990 keskmise järgi: 2 kraadi külmem on tumesinine, 3 kraadi soojem tumepunane */
  const TOONID = [[31,63,143],[79,134,214],[188,215,245],[253,232,204],[246,160,84],[219,68,44],[150,28,46]];
  const varv = v => { const u = piir(0, .9999, (v - KESK + 20) / 50) * (TOONID.length - 1), i = Math.floor(u); return TOONID[i].map((q, n) => Math.round(q + (TOONID[i + 1][n] - q) * (u - i))); };
  const TAHT = ['..#.....#..', '.###...###.', '###.#.#.###', '.#.##.##.#.', '..#.#.#.#..', '.....#.....'], POHI = [43,58,122], HELE = [196,208,240], TUME = [30,41,95]; /* muster on rahulik sinine, värv jääb triipudele */
  let W, H, D, tel, R, rx, jalg, lai, kangas, vana = null, vahetus = 0, valik = null, kuni = 0, nahtav = true, tootab = false, eelmine = 0;
  let mx = null, joud = 0, silt = 0, enne = 0, naps = null, hiirega = false, sallY = null; /* valitud aasta märk libiseb sujuvalt: mx on märgi koht, joud 0–1 näitab, kas salli hoitakse, silt on sildi tõus, naps on näpu või kursori kõrgus */
  const MOOT = () => tel ? { rida: 3.8, ridu: 37, narmas: 14, all: W < 381 ? 81 : 67 } : { rida: 5.2, ridu: 31, narmas: 23, all: 88 };
  /* Kudum joonistatakse üks kord valmis, edasi ainult lainetab */
  const koo = () => {
    const m = MOOT(), n = tel && W < 470 ? N : Math.round(W / (tel ? 4.6 : 6.1)), s = W / n, r = m.rida, o = document.createElement('canvas'), g = o.getContext('2d'), aasta = x => varv(ILM[Math.min(N - 1, Math.floor((x + .5) / n * N))]);
    lai = m.ridu * r + m.narmas; o.width = Math.ceil(W * D); o.height = Math.ceil(lai * D); g.scale(D, D); g.lineCap = 'round';
    for (let y = 0; y < m.ridu; y++) for (let x = 0; x < n; x++) {
      let v = aasta(x);
      if (y < 17) { v = POHI; if (y > 2 && y < 14) { const q = ((x - (n >> 1) + 5) % 16 + 16) % 16, a = y - 3; if (q < 11 && TAHT[a < 6 ? a : 10 - a][q] === '#') v = HELE; } }
      else if (y === 17 || y >= m.ridu - 2) v = TUME;
      const X = x * s, Y = y * r, toon = q => `rgb(${v.map(e => Math.min(255, Math.round(e * q)))})`; g.fillStyle = toon(.72); g.fillRect(X, Y, s + .5, r + .5);
      for (const q of [-1, 1]) { g.fillStyle = toon(q < 0 ? 1.02 : .94); g.beginPath(); g.ellipse(X + s / 2 + q * s * .235, Y + r * .52, s * .205, r * .7, q * .5, 0, 7); g.fill(); }
    }
    for (let x = 0; x < n; x += tel ? 2 : 1) { const X = (x + .5) * s, Y = m.ridu * r - 1, L = m.narmas; g.strokeStyle = `rgb(${POHI.map(q => q + 22)})`; g.lineWidth = s * (tel ? .9 : .45); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + s * (x % 3 - 1) * .35, Y + L * .5, X, Y + L * (.72 + x * 7 % 5 * .05)); g.stroke(); }
    return o;
  };
  /* Ristpistes tähed. Teksti ja nuppude juurde neid ei panda, sest seal näeb rist välja nagu sulgemise nupp */
  const ristid = () => {
    const o = pea.querySelector('.ristid') || k.parentNode.insertBefore(Object.assign(document.createElement('canvas'), { className: 'ristid', ariaHidden: 'true' }), k), b = pea.getBoundingClientRect(), h = b.height, g = o.getContext('2d'), j = juhus(70);
    o.width = W * D; o.height = h * D; g.scale(D, D); g.lineCap = 'round'; g.lineWidth = 1.1; const keelud = [...pea.querySelectorAll('.kodumark, .keel, #esiseis, #alustus, h1, #jutt, .otsi, .siitread, .uuendused, .otsetee > *, .rebasejutt, .kootud > .reb')].map(e => e.getBoundingClientRect()).filter(r => r.width); const nurk = pea.querySelector('.keel')?.getBoundingClientRect(); if (nurk) keelud.push({ left: nurk.left - 150, right: nurk.right, top: 0, bottom: nurk.bottom + 30 });   // „Uudised“ ja andmete aeg tulevad nähtavale hiljem
    const tekst = (e, r) => e.left - 36 < r.x && e.right + 36 > r.x && e.top - 18 < r.y && e.bottom + 18 > r.y;
    for (let i = 0; i < (tel ? 34 : W / 20); i++) { const x = j() * W, y = j() * (h - lai - MOOT().all - 14), s = 1.6 + j() * 2.4, a = .16 + j() * .42; if (keelud.some(e => tekst(e, { x: x + b.left, y: y + b.top }))) continue; g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); }
  };
  const kuma = (x, y, r, v) => { c.save(); c.translate(x, y); c.scale(1, .1); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${v},.6)`); g.addColorStop(1, `rgba(${v},0)`); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  const joonista = t => {
    const all = MOOT().all, y0 = H - lai - all, A = tel ? 5 : 8, lame = x => Math.exp(-Math.pow((x - rx) / (R * .52), 4)), y = x => { const l = Math.sin(x / (tel ? 46 : 128) + t * .32) * A + Math.sin(x / (tel ? 21 : 57) - t * .24) * A * .35, h = joud * Math.exp(-Math.pow((x - mx) / (tel ? 52 : 150), 2)); return y0 + (l * (1 - h * .8) - h * (tel ? 5 : 5)) * (1 - lame(x)) + (tel ? 4 : 8) * lame(x); };
    /* Hoitud koht kerkib ja lainetab vähem, nagu tõstaks keegi salli kergelt üles */
    if (valik !== null && t > kuni) { valik = null; naps = null; seis(); } const siht = ((valik ?? N - 1) + .5) / N * W, dt = Math.min(.1, Math.max(0, t - enne)), kiirus = q => vaikne.matches ? 1 : 1 - Math.exp(-dt / q); enne = t;
    if (mx === null) mx = siht; mx += (siht - mx) * kiirus(valik === null ? .8 : hiirega ? .2 : .07); joud += ((valik === null ? 0 : 1) - joud) * kiirus(.32); sallY = y;
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    const sl = tel ? 3 : Math.max(5, Math.ceil(W / 320)), ees = vana ? (t - vahetus) / 1.3 * W : W; if (ees >= W) vana = null; /* uus kudum tuleb vasakult */
    for (let x = 0; x < W; x += sl) { const u = y(x), v = piir(-.26, .26, (y(x + sl) - u) / sl * 1.1), w = Math.min(sl, W - x); c.drawImage(vana && x > ees ? vana : kangas, x * D, 0, w * D, kangas.height, x, u, w + .6, lai); c.fillStyle = v > 0 ? `rgba(8,10,45,${v})` : `rgba(255,255,255,${-v * .6})`; c.fillRect(x, u, w + .3, lai - MOOT().narmas); }
    const kera = (x, r, v1, v2, f) => {
      const b = y(x) + 2; kuma(x, b, r, '20,22,66'); c.save(); c.translate(x, b - r); c.rotate(f + Math.sin(t * .35 + f) * .1); c.strokeStyle = '#d9c9a8'; c.lineCap = 'round'; c.lineWidth = r * .1;
      if (f < 1) for (const q of [-1.45, -1.95]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(q) * r * 2.1, Math.sin(q) * r * 2.1); c.stroke(); c.fillStyle = '#ffb36b'; c.beginPath(); c.arc(Math.cos(q) * r * 2.15, Math.sin(q) * r * 2.15, r * .13, 0, 7); c.fill(); }
      c.fillStyle = v1; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.clip(); c.strokeStyle = v2; c.lineWidth = r * .07; for (let i = -5; i < 6; i++) { c.beginPath(); c.ellipse(-r * .2, i * r * .2, r * 1.2, r * .55, .6, 0, 7); c.stroke(); } for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(r * .55, r * .3, r * (.25 + i * .16), r * (.6 + i * .16), -.5, 0, 7); c.stroke(); } c.restore();
    };
    const kx = rx - R * (tel ? .78 : .74), kr = tel ? 19 : 36, a = kx - kr * .5, b = kx - (tel ? 110 : 230); if (tel || W > 1230) { /* kitsamal ekraanil on kera kohal nupud */ c.strokeStyle = '#ff9a5c'; c.lineWidth = tel ? 2 : 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, y(a) - 1); for (let i = 1; i <= 30; i++) { const q = a + (b - a) * i / 30; c.lineTo(q, y(q) - 1 - Math.max(0, Math.sin(i * .55)) * (tel ? 5 : 9)); } c.stroke();
    kera(kx, kr, '#f0762f', '#ffb27a', 0); }
    kuma(rx + R * .02, y(rx) + 1, R * .52, '60,36,40');
    /* Valitud aasta */
    const m = MOOT(), i = piir(0, N - 1, Math.floor(mx / W * N)), samm = W / N, lw = Math.max(samm + 4, tel ? 13 : 16), x = piir(2, W - lw - 2, mx - lw / 2), yv = y(mx), yb = yv + 18 * m.rida - 5, hh = (m.ridu - 20) * m.rida + 10;
    c.save(); c.shadowColor = `rgba(8,10,45,${.25 + .35 * joud})`; c.shadowBlur = 14; c.shadowOffsetY = 4; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 2, yb - 2, lw + 4, hh + 4, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(x, yb, lw, hh, 5); c.clip(); c.drawImage(kangas, (i + .1) * samm * D, 18.2 * m.rida * D, samm * .8 * D, (m.ridu - 20.4) * m.rida * D, x, yb, lw, hh); c.restore();
    /* Silt on triibu kohal; kui näpp või kursor on kõrgemal, tõuseb silt temast üle */
    const alus = yb - 11; silt += ((naps === null ? 0 : piir(0, 18 * m.rida + 34, alus - naps[0] + naps[1])) - silt) * kiirus(.09);
    if (margil.dataset.i !== i + ILM[i] + '') { margil.dataset.i = i + ILM[i] + ''; margil.innerHTML = `<span>${ALGUS + i}</span><b>${kraad(i)}</b><i></i>`; laius = margil.offsetWidth; }
    const px = piir(8, W - laius - 8, mx - laius / 2); margil.style.transform = `translate(${px.toFixed(1)}px,${(alus - 36 - silt).toFixed(1)}px)`; margil.lastChild.style.left = piir(20, laius - 20, mx - px).toFixed(1) + 'px';
    if (vana && ees < W) { c.fillStyle = '#ff9a5c'; c.beginPath(); c.arc(ees, y(ees) + 9 * m.rida, tel ? 4 : 6, 0, 7); c.fill(); }
    c.textBaseline = 'middle'; c.font = '600 13px Bricolage, sans-serif'; c.fillStyle = '#c3cdea'; for (const q of [1940, 1960, 1980, 2000, LOPP]) { c.textAlign = q === ALGUS ? 'left' : q === LOPP ? 'right' : 'center'; c.fillText(q, q === ALGUS ? 14 : q === LOPP ? W - 14 : (q - ALGUS + .5) / N * W, H - all + (tel ? 21 : 27)); }
  };
  const seis = () => { const i = valik ?? N - 1; k.setAttribute('aria-valuenow', ALGUS + i); k.setAttribute('aria-valuetext', `${ALGUS + i}: ${kraad(i)}`); };
  const aeg = () => vaikne.matches ? 20 : performance.now() / 1000 + 20;
  const kaader = p => { if (!nahtav || document.hidden) { tootab = false; return; } if (joud > .01 || p - eelmine > 30) { eelmine = p; joonista(aeg()); } if (vaikne.matches) { tootab = false; return; } requestAnimationFrame(kaader); };
  const kaivita = () => { if (!tootab && kangas) { tootab = true; eelmine = 0; requestAnimationFrame(kaader); } };
  const sea = () => {
    const w = k.clientWidth, h = k.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; const uus = w !== W || h !== H || d !== D; W = w; H = h; D = d; tel = W < 620;
    if (uus) { R = reb.offsetHeight; rx = reb.offsetLeft + reb.offsetWidth / 2; k.width = W * D; k.height = H * D; vana = null; mx = null; margil.dataset.i = ''; kangas = koo(); joonista(aeg()); } ristid(); kaivita();
  };
  const vali = (i, aega = 6) => { valik = piir(0, N - 1, i); kuni = vaikne.matches ? 1e9 : aeg() + aega; seis(); if (vaikne.matches) joonista(aeg()); };
  /* Hiir: kursor peab salli peal hetke paigal olema või tuleb vajutada, üle libisev kursor midagi ei muuda. Telefonis: puudutus või lohistamine, silt jääb pärast veel lugemiseks ette. Salli kohal olev taevas ei vali midagi */
  let hoian = false, ootel; const lahti = aega => { clearTimeout(ootel); hoian = false; naps = null; if (valik === null) return; if (vaikne.matches) { if (aega < 2) { valik = null; seis(); joonista(aeg()); } } else kuni = aeg() + aega; };
  const naita = e => {
    const b = k.getBoundingClientRect(), x = e.clientX - b.left, u = e.clientY - b.top, sees = sallY && u > sallY(piir(0, W, x)) - 8 && u < H - 30, hiir = e.pointerType === 'mouse'; k.style.cursor = sees ? 'ew-resize' : 'default';
    if (e.type === 'pointerdown' && !hiir && sees) hoian = true; clearTimeout(ootel); if (!sees && !hoian) { if (hiir && naps) lahti(2.5); return; }
    const vota = () => { hiirega = hiir; naps = [hiir ? 1e4 : u, 40]; vali(Math.floor(x / W * N), 1e9); }; if (!hiir || naps || e.type === 'pointerdown') vota(); else ootel = setTimeout(vota, 260);
  };
  Kudum.koht = q => { const j = lahim(q); if (j === jaam) return; ilm(j); valik = null; seis(); if (!kangas) return; vana = vaikne.matches ? null : kangas; kangas = koo(); vahetus = aeg(); if (vaikne.matches) joonista(aeg()); else kaivita(); };
  ilm(typeof valitudKoht === 'function' ? lahim(valitudKoht()) : null); k.setAttribute('role', 'slider'); k.tabIndex = 0; k.setAttribute('aria-label', en ? 'Average temperature by year' : 'Keskmine temperatuur aastate kaupa'); k.setAttribute('aria-valuemin', ALGUS); k.setAttribute('aria-valuemax', LOPP); seis();
  k.addEventListener('pointerdown', naita); k.addEventListener('pointermove', naita); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) k.addEventListener(q, e => { if (e.pointerType !== 'mouse') lahti(q === 'pointercancel' ? .3 : 4); else if (q !== 'pointerup') lahti(2.5); });
  k.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -N, End: N }[e.key]; if (!n) return; e.preventDefault(); vali((valik ?? N - 1) + n); });
  new IntersectionObserver(e => { nahtav = e[0].isIntersecting; if (nahtav) kaivita(); }).observe(k); document.addEventListener('visibilitychange', kaivita); vaikne.addEventListener?.('change', kaivita);
  document.fonts.load('800 17px Bricolage').catch(() => 0).then(() => { sea(); new ResizeObserver(sea).observe(pea); /* seisu rida ja alustuse kast ilmuvad hiljem */ for (const q of pea.querySelectorAll('#esiseis, #alustus')) new ResizeObserver(ristid).observe(q); });
})();
