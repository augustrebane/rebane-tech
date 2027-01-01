/* Avaandmete esileht: künkad ja taevatähed päises ning sall ekraani allservas.
   Salli iga triip on ühe aasta keskmine õhutemperatuur valitud koha lähimas ilmajaamas (ilmalugu.js). Kui kohta pole valitud, siis Eesti ilmajaamade keskmine. Jaam leitakse brauseris, koht seadmest välja ei lähe. */
const Kudum = { koht() {} };
(() => {
  const pea = document.querySelector('.avataevas.kootud'), reb = pea?.querySelector(':scope > .reb'), k = document.getElementById('kangas'), kast = k?.parentNode; if (!reb || !k?.getContext) return;
  const L = ILMALUGU, ALGUS = L.algus, N = L.eesti.length, LOPP = ALGUS + N - 1, c = k.getContext('2d'), vaikne = matchMedia('(prefers-reduced-motion: reduce)'), en = document.documentElement.lang === 'en', piir = (a, b, x) => Math.min(b, Math.max(a, x));
  const juhus = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const silt = kast.appendChild(Object.assign(document.createElement('div'), { className: 'sallisilt' })), jutt = document.getElementById('sallijutt'); silt.setAttribute('aria-hidden', true);
  let ILM, KESK, jaam;
  /* Enne aastat L.amet ja jaama lünkades on arv meie arvutus, seda näitab sõna „umbes" */
  const umbes = i => ALGUS + i < L.amet || !!jaam?.u.includes(ALGUS + i), kraad = i => (umbes(i) ? (en ? 'about ' : 'umbes ') : '') + (ILM[i] / 10).toFixed(1).replace('.', en ? '.' : ',').replace('-', '−') + ' °C';
  const lahim = q => q?.x && q?.y ? L.jaamad.reduce((a, b) => Math.hypot(a.x - q.x, a.y - q.y) <= Math.hypot(b.x - q.x, b.y - q.y) ? a : b) : null, nimi = () => jaam ? jaam.n : en ? 'Estonia' : 'Eesti';
  const ilm = j => { jaam = j; ILM = j ? j.t : L.eesti; KESK = ILM.slice(1961 - ALGUS, 1991 - ALGUS).reduce((a, b) => a + b, 0) / 30; if (jutt) jutt.textContent = en ? `Each stripe on the scarf is one year: the first is ${ALGUS}, the last ${LOPP}. The colour shows that year’s average temperature ${j ? 'at the nearest weather station, ' + j.n : 'in Estonia'}. Touch a stripe to see the year.` : `Iga triip sallil on üks aasta: esimene on ${ALGUS}, viimane ${LOPP}. Värv näitab aasta keskmist temperatuuri ${j ? `lähimas ilmajaamas (${j.n})` : 'Eestis'}. Puuduta triipu, siis näed aastat.`; };
  /* Temperatuur värviks jaama aastate 1961–1990 keskmise järgi: 2 kraadi külmem on tumesinine, 3 kraadi soojem tumepunane */
  const TOONID = [[31,63,143],[79,134,214],[188,215,245],[253,232,204],[246,160,84],[219,68,44],[150,28,46]], varv = v => { const u = piir(0, .9999, (v - KESK + 20) / 50) * (TOONID.length - 1), i = Math.floor(u); return TOONID[i].map((q, n) => q + (TOONID[i + 1][n] - q) * (u - i)); };
  const POHI = [39,50,112], MUSTER = [212,222,246], AAR = [22,28,74], NARMAS = [64,77,148], TAHT = ['...#...#...', '...##.##...', '...##.##...', '###.#.#.###', '.###...###.', '...........'], korda = (n, v) => Array(n).fill(v);
  /* Read ülalt alla: kaheksakannad ja nende all aastate triibud */
  const READ = [AAR, ...korda(13, POHI), AAR, ...korda(9, 'aasta'), AAR], TRIIP = 15, TRIIBU_LOPP = 24, tahes = (y, x) => TAHT[y < 6 ? y : 10 - y]?.[x] === '#';
  let W, H, D, tel, rida, korge, laine, kangas, vana = null, vahetus = 0, valik = null, kuni = 0, mx = null, joud = 0, nahtav = true, tootab = false, viimane = 0, narmas;

  /* Sall sirgelt, üks kord valmis joonistatud. Igal aastal on sama palju silmuseid */
  const koo = () => {
    const k1 = Math.max(2, Math.round(W / N / (rida * 1.12))), n = N * k1, s = W / n, o = document.createElement('canvas'), g = o.getContext('2d'); o.width = Math.ceil(W * D); o.height = Math.ceil(korge * D); g.scale(o.width / W, o.height / korge);
    for (let x = 0; x < n; x++) { const a = varv(ILM[Math.floor(x / k1)]), q0 = ((x - (n >> 1) + 5) % 15 + 15) % 15; for (let y = 0; y < READ.length; y++) { const v = READ[y] === 'aasta' ? a : y > 1 && y < 13 && q0 < 11 && tahes(y - 2, q0) ? MUSTER : READ[y], X = x * s, Y = y * rida, toon = q => `rgb(${v.map(e => Math.round(piir(0, 255, e * q)))})`; g.fillStyle = toon(.82); g.fillRect(X, Y, s + .4, rida + .4); for (const q of [-1, 1]) { g.fillStyle = toon(q < 0 ? 1.04 : .96); g.beginPath(); g.ellipse(X + s / 2 + q * s * .235, Y + rida * .52, s * .205, rida * .7, q * .5, 0, 7); g.fill(); } } }
    return o;
  };
  /* Salli ülemine serv: pikad aeglased lained */
  const serv = (x, t) => { const p = tel ? 58 : 165; return laine * 1.3 + 2 + laine * (Math.sin(x / p + t * .5) + .3 * Math.sin(x / p * 2.1 - t * .34 + 1)); };
  /** Joonistab kaadri; t on aeg sekundites. */
  const joonista = t => {
    const dt = Math.min(.1, Math.max(0, t - viimane)), kiirus = q => vaikne.matches ? 1 : 1 - Math.exp(-dt / q); viimane = t; if (valik !== null && t > kuni) lahti(0);
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); const y = x => serv(x, t), samm = tel ? 4 : 6;
    /* Salli all on lehe lõpu tume toon, nii et lehe sisu alt läbi ei paista */
    c.save(); c.shadowColor = 'rgba(4,6,28,.55)'; c.shadowBlur = 9 * D; c.fillStyle = '#0b0e2b'; c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += samm) c.lineTo(x, y(x) + 1); c.lineTo(W + 20, H + 20); c.fill(); c.restore();
    c.lineCap = 'round'; c.lineWidth = tel ? 1.3 : 1.8; const np = tel ? 4.5 : 6; for (let x = np / 2, i = 0; x < W; x += np, i++) { const Y = y(x) + korge - 1; c.strokeStyle = `rgb(${i % 2 ? NARMAS : POHI})`; c.beginPath(); c.moveTo(x, Y); c.lineTo(x + Math.sin(x / 80 + t * .8) * 1.2, Y + narmas * (1 + .12 * Math.sin(i * 1.7))); c.stroke(); }
    const laota = o => { const q = o.width / W; for (let x = 0; x < W; x += samm) { const w = Math.min(samm, W - x), Y = y(x), a = (y(x + w) - Y) / w; c.setTransform(D, a * D, 0, D, x * D, Y * D); c.drawImage(o, x * q, 0, Math.max(1, w * q), o.height, 0, 0, w + .5, korge); } c.setTransform(D, 0, 0, D, 0, 0); };
    const uus = vana ? piir(0, 1, (t - vahetus) / .7) : 1; if (vana) laota(vana); c.globalAlpha = uus; laota(kangas); c.globalAlpha = 1; if (uus === 1) vana = null;
    /* Voldi vari ja valgus */
    for (let x = 0; x < W; x += samm) { const v = piir(-1, 1, (y(x + 8) - y(x - 8)) / 16 * (tel ? 9 : 13)); c.fillStyle = v > 0 ? `rgba(8,10,45,${v * .3})` : `rgba(255,255,255,${-v * .1})`; c.fillRect(x, y(x), Math.min(samm, W - x), korge); }
    /* Valitud aasta: sama triip valges raamis, natuke kõrgem */
    joud += ((valik === null ? 0 : 1) - joud) * kiirus(.12); if (Math.abs(joud - (valik === null ? 0 : 1)) < .01) joud = Math.round(joud);
    if (valik !== null) { const siht = (valik + .5) / N * W; mx = mx === null ? siht : mx + (siht - mx) * kiirus(.07); if (Math.abs(siht - mx) < .2) mx = siht; }
    if (joud && mx !== null) {
      const i = piir(0, N - 1, Math.floor(mx / W * N)), lw = Math.max(W / N, tel ? 10 : 14), x = piir(3, W - lw - 3, mx - lw / 2), Y = y(mx) + TRIIP * rida - 3, h = (TRIIBU_LOPP - TRIIP) * rida + 6; c.globalAlpha = joud; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 2, Y - 2, lw + 4, h + 4, 5); c.fill(); c.fillStyle = `rgb(${varv(ILM[i]).map(Math.round)})`; c.beginPath(); c.roundRect(x, Y, lw, h, 3.5); c.fill(); c.globalAlpha = 1;
      if (silt.dataset.i !== i + nimi()) { silt.dataset.i = i + nimi(); silt.innerHTML = `<small>${en ? 'Yearly average' : 'Aasta keskmine'}, ${nimi()}</small><span>${ALGUS + i}</span>${kraad(i)}<i></i>`; }
      const l = silt.offsetWidth, px = piir(6, W - l - 6, mx - l / 2), nool = piir(16, l - 16, x + lw / 2 - px); silt.style.transform = `translateX(${px.toFixed(1)}px)`; silt.lastChild.style.cssText = `left:${nool.toFixed(1)}px;height:${(Y + 2).toFixed(0)}px`;
    }
    silt.classList.toggle('on', valik !== null);
  };
  const aeg = () => vaikne.matches ? 20 : performance.now() / 1000 + 20, seis = () => { const i = valik ?? N - 1; k.setAttribute('aria-valuenow', ALGUS + i); k.setAttribute('aria-valuetext', `${ALGUS + i}: ${kraad(i)}`); };
  /* Umbes 30 kaadrit sekundis: aeglaseks laineks piisab ja telefon ei kuumene */
  const kaader = () => { tootab = nahtav && !document.hidden && !vaikne.matches; if (!tootab) return; const t = aeg(); if (t - viimane > .028) joonista(t); requestAnimationFrame(kaader); };
  const kaivita = () => { if (!kangas) return; if (vaikne.matches) { vana = null; joonista(aeg()); } else if (!tootab) { tootab = true; requestAnimationFrame(kaader); } };
  const vali = (i, aega) => { valik = piir(0, N - 1, i); kuni = aeg() + aega; if (vaikne.matches) { kuni = 1e9; } seis(); kaivita(); };
  let hoian = false, pooleli = null, algusX = 0, ootel, sulge; const lahti = aega => { clearTimeout(ootel); clearTimeout(sulge); hoian = false; if (valik === null) return; if (aega) { kuni = aeg() + aega; if (vaikne.matches) { kuni = 1e9; sulge = setTimeout(() => lahti(0), aega * 1000); } } else { valik = null; seis(); if (vaikne.matches) joonista(aeg()); } };

  /* Hiir peab salli peal hetke paigal olema, üle libisev kursor midagi ei ava. Telefonis: puudutus või lohistamine, silt jääb pärast veel lugemiseks ette. Kes sallilt alustades lehte kerib, sellele silti ei näita */
  const naita = e => {
    const b = k.getBoundingClientRect(), i = Math.floor((e.clientX - b.left) / W * N), hiir = e.pointerType === 'mouse', alla = e.type === 'pointerdown'; if (alla) { hoian = true; algusX = e.clientX; } else if (!hiir && valik === null && Math.abs(e.clientX - algusX) < 8) return; clearTimeout(ootel); clearTimeout(sulge); pooleli = null;
    if (!hiir && !hoian) return; if (valik === null) mx = null; if (valik === null && (hiir ? !alla : alla)) { pooleli = i; ootel = setTimeout(() => vali(i, 1e9), hiir ? 220 : 110); } else vali(i, 1e9);
  };
  k.addEventListener('pointerdown', naita); k.addEventListener('pointermove', naita);
  k.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; if (pooleli !== null) vali(pooleli, 1e9); pooleli = null; lahti(4); }); k.addEventListener('pointercancel', () => { pooleli = null; lahti(0); }); k.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') lahti(.6); });
  k.addEventListener('keydown', e => { if (e.key === 'Escape') return lahti(0); const n = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -N, End: N }[e.key]; if (!n) return; e.preventDefault(); vali((valik ?? N - 1) + n, 1e9); });
  k.addEventListener('focus', () => { if (k.matches(':focus-visible') && !hoian) vali(valik ?? N - 1, 1e9); }); k.addEventListener('blur', () => lahti(0));

  /* Päis: künkad rebase all ja ristpistes tähed taevas. Teksti ja nuppude juurde tähti ei panda, sest seal näeb rist välja nagu sulgemise nupp */
  const kiht = n => pea.querySelector('.' + n) || pea.insertBefore(Object.assign(document.createElement('canvas'), { className: n, ariaHidden: 'true' }), reb), loe = (o, w, h, d) => { o.width = w * d; o.height = h * d; const g = o.getContext('2d'); g.scale(d, d); return g; };
  const kynkad = (w, d, kitsas) => {
    const o = kiht('kynkad'), h = o.clientHeight, g = loe(o, w, h, d), hx = reb.offsetLeft + reb.offsetWidth / 2, tipp = kitsas ? 30 : 58, A = kitsas ? 5 : 14, P = kitsas ? 120 : 336, taga = x => h - tipp * 1.25 - A * Math.sin(x / P + 1), ees = x => h - tipp * 1.02 + (kitsas ? 3 : 7) * Math.sin((x - hx) / (P * 1.25)) * .8 - tipp * .06 * Math.exp(-(((x - hx) / (P * .9)) ** 2)), j = juhus(77);
    const kyngas = (f, v) => { g.fillStyle = v; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, f(x)); g.lineTo(w, h); g.fill(); }; kyngas(taga, '#26376f'); g.fillStyle = '#1d2c60';
    for (let i = 0; i < (kitsas ? 16 : w / 34); i++) { const x = j() * w, s = (kitsas ? 15 : 30) * (.6 + j() * .8), y = taga(x) + 3; if (Math.abs(x - hx) < (kitsas ? 84 : 190)) continue; for (const [u, l] of [[1, .2], [.72, .27], [.42, .34]]) { g.beginPath(); g.moveTo(x, y - s * u - s * .25); g.lineTo(x + s * l, y - s * (u - .42)); g.lineTo(x - s * l, y - s * (u - .42)); g.fill(); } }
    kyngas(ees, '#10143a');
  };
  const tahed = (w, d, kitsas) => {
    const o = kiht('ristid'), b = pea.getBoundingClientRect(), h = b.height, g = loe(o, w, h, d), j = juhus(70); g.lineCap = 'round'; g.lineWidth = 1.1; const keelud = [...pea.querySelectorAll('.kodumark, .keel, #esiseis, #alustus, h1, #jutt, .otsi, .siitread, .uuendused, .otsetee > *, .rebasejutt, .kootud > .reb')].map(e => e.getBoundingClientRect()).filter(r => r.width); const nurk = pea.querySelector('.keel')?.getBoundingClientRect(); if (nurk) keelud.push({ left: nurk.left - 150, right: nurk.right, top: 0, bottom: nurk.bottom + 30 });
    for (let i = 0; i < (kitsas ? 34 : w / 20); i++) { const x = j() * w, y = j() * (h - (kitsas ? 70 : 130)), s = 1.6 + j() * 2.4, a = .16 + j() * .42, X = x + b.left, Y = y + b.top; if (keelud.some(e => e.left - 36 < X && e.right + 36 > X && e.top - 18 < Y && e.bottom + 18 > Y)) continue; g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); }
  };
  const paiseks = () => { const w = pea.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (w) { kynkad(w, d, w < 620); tahed(w, d, w < 620); } };
  const sea = () => { const w = k.clientWidth, h = k.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !h || w === W && h === H && d === D) return; W = w; H = h; D = d; tel = W < 620; rida = tel ? 1.6 : 2.05; korge = READ.length * rida; laine = tel ? 1.7 : 2.8; narmas = tel ? 4 : 6; k.width = W * D; k.height = H * D; vana = null; mx = null; kangas = koo(); joonista(aeg()); kaivita(); };
  Kudum.koht = q => { const j = lahim(q); if (j === jaam) return; ilm(j); seis(); if (!kangas) return; vana = kangas; kangas = koo(); vahetus = aeg(); kaivita(); };

  ilm(typeof valitudKoht === 'function' ? lahim(valitudKoht()) : null); k.setAttribute('role', 'slider'); k.tabIndex = 0; k.setAttribute('aria-label', en ? 'Average temperature by year' : 'Keskmine temperatuur aastate kaupa'); k.setAttribute('aria-valuemin', ALGUS); k.setAttribute('aria-valuemax', LOPP); seis();
  new IntersectionObserver(e => { nahtav = e[0].isIntersecting; if (nahtav) kaivita(); }).observe(k); document.addEventListener('visibilitychange', kaivita); vaikne.addEventListener?.('change', kaivita);
  document.fonts.load('800 17px Bricolage').catch(() => 0).then(() => { sea(); new ResizeObserver(sea).observe(k); new ResizeObserver(paiseks).observe(pea); /* seisu rida ja alustuse kast ilmuvad hiljem */ for (const q of pea.querySelectorAll('#esiseis, #alustus')) new ResizeObserver(paiseks).observe(q); });
})();
