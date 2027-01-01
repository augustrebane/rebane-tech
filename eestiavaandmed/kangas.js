/* Esilehe päis: rebane istub paigal lebaval sallil, mille iga triip on ühe aasta keskmine õhutemperatuur valitud koha lähimas ilmajaamas (ilmalugu.js). Kui kohta pole valitud, siis Eesti ilmajaamade keskmine. Jaam leitakse brauseris, koht seadmest välja ei lähe. */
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
  /* Kaheksakand. Muster on salli enda toonis, värv jääb triipudele */
  const TAHT = ['...#...#...', '...##.##...', '...##.##...', '###.#.#.###', '.###...###.', '...........'], POHI = [27,33,84], MUSTER = [80,94,160], AAR = [46,55,118], TUME = [19,24,64];
  let W, H, D, tel, R, rx, lai, kangas, vana = null, vahetus = 0, valik = null, kuni = 0, nahtav = true, tootab = false;
  let mx = null, joud = 0, silt = 0, enne = 0, naps = null, hiirega = false; /* valitud aasta märk libiseb sujuvalt: mx on märgi koht, joud 0–1 näitab, kas aastat hoitakse, silt on sildi tõus, naps on näpu või kursori kõrgus */
  const MOOT = () => tel ? { rida: 3.8, ridu: 37, narmas: 14, all: W < 381 ? 81 : 67 } : { rida: 5.2, ridu: 31, narmas: 23, all: 88 };
  /* Salli ülemine serv: paar pikka pehmet volti, rebase all sirge */
  const servas = x => { const q = Math.pow((x - rx) / (R * .62), 4), l = Math.exp(-q), p = piir(tel ? 300 : 520, 900, W / 2.3), a = x / p * 2 * PI; return H - lai - MOOT().all + (Math.sin(a - .6) + Math.sin(a * 2.3 + 1) * .22) * (tel ? 4 : 8) * (1 - l) + (tel ? 4 : 8) * l; };
  /* Kõik, mis ei liigu, joonistatakse üks kord valmis: sall, lõngakera, rebase vari ja aastaarvud. Igal aastal on sama palju silmuseid, triibud on ühelaiused */
  const koo = () => {
    const m = MOOT(), k1 = Math.max(1, Math.round(W / N / 5.6)), n = N * k1, s = W / n, r = m.rida, o = document.createElement('canvas'), g = o.getContext('2d');
    o.width = Math.ceil(W * D); o.height = Math.ceil(H * D); g.scale(D, D); g.lineCap = 'round';
    const kx = rx - R * (tel ? .78 : .74), kr = tel ? 19 : 36, keraga = tel || W > 1230; /* kitsamal ekraanil on kera kohal nupud */
    if (keraga) { const q = tel ? .55 : 1, a = kx - kr * .7, y = servas(a) - 2; g.strokeStyle = '#ff9a5c'; g.lineWidth = tel ? 2 : 3.2; g.beginPath(); g.moveTo(a, y); g.bezierCurveTo(a - 36 * q, y + 2, a - 44 * q, y - 22 * q, a - 74 * q, y - 15 * q); g.bezierCurveTo(a - 98 * q, y - 9 * q, a - 92 * q, y + 4, a - 122 * q, y + 16); g.stroke(); } // lõng läheb salli serva taha
    for (let x = 0; x < n; x++) {
      const X = x * s, Y0 = servas(X + s / 2), volt = piir(-.12, .12, (servas(X + s / 2 + 20) - servas(X + s / 2 - 20)) / 40 * 1.5), aasta = varv(ILM[Math.floor(x / k1)]), q0 = ((x - (n >> 1) + 5) % 15 + 15) % 15;
      for (let y = 0; y < m.ridu; y++) {
        let v = y < 1 ? AAR : y < 17 ? POHI : y === 17 || y >= m.ridu - 2 ? TUME : aasta; if (y > 2 && y < 14 && q0 < 11 && TAHT[y - 3 < 6 ? y - 3 : 13 - y][q0] === '#') v = MUSTER;
        const Y = Y0 + y * r, toon = q => `rgb(${v.map(e => piir(0, 255, Math.round(e * q * (1 - (v === aasta ? volt * .35 : volt)))))})`; g.fillStyle = toon(.8); g.fillRect(X, Y, s + .5, r + .5);
        for (const q of [-1, 1]) { g.fillStyle = toon(q < 0 ? 1.02 : .96); g.beginPath(); g.ellipse(X + s / 2 + q * s * .235, Y + r * .52, s * .205, r * .7, q * .5, 0, 7); g.fill(); }
      }
    }
    /* Narmad: salli enda lõngast tutid, iga tutt kolmest lõngast */
    const np = tel ? 9 : 14, L = m.narmas; for (let x = np / 2; x < W + np; x += np) { const Y = servas(x) + m.ridu * r - 1; g.lineWidth = np * .2; for (const q of [-1, 1, 0]) { g.strokeStyle = `rgb(${q ? POHI : AAR})`; g.beginPath(); g.moveTo(x + q * np * .24, Y); g.bezierCurveTo(x + q * np * .1, Y + L * .3, x + q * np * .1, Y + L * .4, x + q * np * .24, Y + L * .82); g.stroke(); } }
    const kuma = (x, y, r, v) => { g.save(); g.translate(x, y); g.scale(1, .1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${v},.6)`); q.addColorStop(1, `rgba(${v},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    if (keraga) { const b = servas(kx) + 2, r = kr; kuma(kx, b, r, '12,15,48'); g.save(); g.translate(kx, b - r); g.strokeStyle = '#d9c9a8'; g.lineWidth = r * .1;
      for (const q of [-1.45, -1.95]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(q) * r * 2.1, Math.sin(q) * r * 2.1); g.stroke(); g.fillStyle = '#ffb36b'; g.beginPath(); g.arc(Math.cos(q) * r * 2.15, Math.sin(q) * r * 2.15, r * .13, 0, 7); g.fill(); }
      g.fillStyle = '#f0762f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.clip(); g.strokeStyle = '#ffb27a'; g.lineWidth = r * .07; for (let i = -5; i < 6; i++) { g.beginPath(); g.ellipse(-r * .2, i * r * .2, r * 1.2, r * .55, .6, 0, 7); g.stroke(); } for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(r * .55, r * .3, r * (.25 + i * .16), r * (.6 + i * .16), -.5, 0, 7); g.stroke(); } g.restore(); }
    kuma(rx + R * .02, servas(rx) + 1, R * .52, '12,15,48');
    g.textBaseline = 'middle'; g.font = '600 13px Bricolage, sans-serif'; g.fillStyle = '#c3cdea'; for (const q of [ALGUS, 1960, 1980, 2000, LOPP]) { g.textAlign = q === ALGUS ? 'left' : q === LOPP ? 'right' : 'center'; g.fillText(q, q === ALGUS ? 14 : q === LOPP ? W - 14 : (q - ALGUS + .5) / N * W, H - m.all + (tel ? 21 : 27)); }
    return o;
  };
  /* Ristpistes tähed. Teksti ja nuppude juurde neid ei panda, sest seal näeb rist välja nagu sulgemise nupp */
  const ristid = () => {
    const o = pea.querySelector('.ristid') || k.parentNode.insertBefore(Object.assign(document.createElement('canvas'), { className: 'ristid', ariaHidden: 'true' }), k), b = pea.getBoundingClientRect(), h = b.height, g = o.getContext('2d'), j = juhus(70);
    o.width = W * D; o.height = h * D; g.scale(D, D); g.lineCap = 'round'; g.lineWidth = 1.1; const keelud = [...pea.querySelectorAll('.kodumark, .keel, #esiseis, #alustus, h1, #jutt, .otsi, .siitread, .uuendused, .otsetee > *, .rebasejutt, .kootud > .reb')].map(e => e.getBoundingClientRect()).filter(r => r.width); const nurk = pea.querySelector('.keel')?.getBoundingClientRect(); if (nurk) keelud.push({ left: nurk.left - 150, right: nurk.right, top: 0, bottom: nurk.bottom + 30 });   // „Uudised“ ja andmete aeg tulevad nähtavale hiljem
    const tekst = (e, r) => e.left - 36 < r.x && e.right + 36 > r.x && e.top - 18 < r.y && e.bottom + 18 > r.y;
    for (let i = 0; i < (tel ? 34 : W / 20); i++) { const x = j() * W, y = j() * (h - lai - MOOT().all - 14), s = 1.6 + j() * 2.4, a = .16 + j() * .42; if (keelud.some(e => tekst(e, { x: x + b.left, y: y + b.top }))) continue; g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); }
  };
  /** Joonistab kaadri; vastus on tõene, kuni miski veel liigub. */
  const joonista = t => {
    if (valik !== null && t > kuni) { valik = null; naps = null; seis(); } const siht = ((valik ?? N - 1) + .5) / N * W, dt = Math.min(.1, Math.max(0, t - enne)), kiirus = q => vaikne.matches ? 1 : 1 - Math.exp(-dt / q); enne = t;
    if (mx === null) mx = siht; mx += (siht - mx) * kiirus(valik === null ? .35 : hiirega ? .16 : .07); if (Math.abs(siht - mx) < .2) mx = siht; joud += ((valik === null ? 0 : 1) - joud) * kiirus(.25); if (Math.abs(joud - (valik === null ? 0 : 1)) < .01) joud = Math.round(joud);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); const uus = vana ? piir(0, 1, (t - vahetus) / .7) : 1; if (vana) c.drawImage(vana, 0, 0); c.globalAlpha = uus; c.drawImage(kangas, 0, 0); c.globalAlpha = 1; if (uus === 1) vana = null; c.setTransform(D, 0, 0, D, 0, 0);
    /* Valitud aasta: sama triip heledas raamis, natuke kõrgem kui teised */
    const m = MOOT(), i = piir(0, N - 1, Math.floor(mx / W * N)), samm = W / N, lw = Math.max(samm, tel ? 11 : 14), x = piir(3, W - lw - 3, mx - lw / 2), yb = servas(mx) + 18 * m.rida - 4, hh = (m.ridu - 20) * m.rida + 8, ky = servas((i + .5) * samm) + 18.3 * m.rida;
    c.save(); c.shadowColor = `rgba(8,10,45,${.35 + .3 * joud})`; c.shadowBlur = 10; c.shadowOffsetY = 3; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 2, yb - 2, lw + 4, hh + 4, 6); c.fill(); c.restore();
    c.save(); c.beginPath(); c.roundRect(x, yb, lw, hh, 4); c.clip(); c.drawImage(kangas, (i + .08) * samm * D, ky * D, samm * .84 * D, (m.ridu - 20.7) * m.rida * D, x, yb, lw, hh); c.restore();
    /* Silt on triibu kohal; kui näpp või kursor on kõrgemal, tõuseb silt temast üle */
    const alus = yb - 11, tous = naps === null ? 0 : piir(0, 18 * m.rida + 34, alus - naps[0] + naps[1]); silt += (tous - silt) * kiirus(.09); if (Math.abs(tous - silt) < .3) silt = tous;
    if (margil.dataset.i !== i + ILM[i] + '') { margil.dataset.i = i + ILM[i] + ''; margil.innerHTML = `<span>${ALGUS + i}</span><b>${kraad(i)}</b><i></i>`; laius = margil.offsetWidth; }
    // Nõel osutab täpselt valitud aastale ka äärmise triibu juures: sildi ümaras nurgas algab ta kõrgemalt
    const px = piir(4, W - laius - 4, mx - laius / 2), n = piir(3, laius - 3, mx - px), e = Math.min(n, laius - n, 18), yles = 18 - Math.sqrt(324 - (18 - e) ** 2); margil.style.transform = `translate(${px.toFixed(1)}px,${(alus - 36 - silt).toFixed(1)}px)`; margil.lastChild.style.cssText = `left:${n.toFixed(1)}px;top:${(36 - yles).toFixed(1)}px;height:${(10 + yles).toFixed(1)}px`;
    return !!vana || mx !== siht || silt !== tous || joud !== (valik === null ? 0 : 1) || valik !== null && kuni < 1e8;
  };
  const seis = () => { const i = valik ?? N - 1; k.setAttribute('aria-valuenow', ALGUS + i); k.setAttribute('aria-valuetext', `${ALGUS + i}: ${kraad(i)}`); };
  const aeg = () => vaikne.matches ? 20 : performance.now() / 1000 + 20;
  /* Sall ise ei liigu: kaadreid on vaja ainult siis, kui valik muutub */
  const kaader = () => { tootab = nahtav && !document.hidden && joonista(aeg()) && !vaikne.matches; if (tootab) requestAnimationFrame(kaader); };
  const kaivita = () => { if (!tootab && kangas) { tootab = true; enne = aeg(); requestAnimationFrame(kaader); } };
  const sea = () => {
    const w = k.clientWidth, h = k.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; const uus = w !== W || h !== H || d !== D; W = w; H = h; D = d; tel = W < 620;
    if (uus) { R = reb.offsetHeight; rx = reb.offsetLeft + reb.offsetWidth / 2; k.width = W * D; k.height = H * D; vana = null; mx = null; margil.dataset.i = ''; lai = MOOT().ridu * MOOT().rida + MOOT().narmas; kangas = koo(); joonista(aeg()); } ristid(); kaivita();
  };
  const vali = (i, aega = 6) => { valik = piir(0, N - 1, i); kuni = vaikne.matches ? 1e9 : aeg() + aega; seis(); if (vaikne.matches) joonista(aeg()); else kaivita(); };
  /* Hiir: kursor peab salli peal hetke paigal olema või tuleb vajutada, üle libisev kursor midagi ei muuda. Telefonis: puudutus või lohistamine, silt jääb pärast veel lugemiseks ette. Salli kohal olev taevas ei vali midagi */
  let hoian = false, ootel; const lahti = aega => { clearTimeout(ootel); hoian = false; naps = null; if (valik === null) return; if (vaikne.matches) { if (aega < 2) { valik = null; seis(); joonista(aeg()); } } else { kuni = aeg() + aega; kaivita(); } };
  const naita = e => {
    const b = k.getBoundingClientRect(), x = e.clientX - b.left, u = e.clientY - b.top, sees = lai && u > servas(piir(0, W, x)) - 8 && u < H - 30, hiir = e.pointerType === 'mouse'; k.style.cursor = sees ? 'ew-resize' : 'default';
    if (e.type === 'pointerdown' && !hiir && sees) hoian = true; clearTimeout(ootel); if (!sees && !hoian) { if (hiir && naps) lahti(2.5); return; }
    const vota = () => { hiirega = hiir; naps = [hiir ? 1e4 : u, 40]; vali(Math.floor(x / W * N), 1e9); }; if (!hiir || naps || e.type === 'pointerdown') vota(); else ootel = setTimeout(vota, 260);
  };
  Kudum.koht = q => { const j = lahim(q); if (j === jaam) return; ilm(j); valik = null; seis(); if (!kangas) return; vana = vaikne.matches ? null : kangas; kangas = koo(); vahetus = aeg(); margil.dataset.i = ''; if (vaikne.matches) joonista(aeg()); else kaivita(); };
  ilm(typeof valitudKoht === 'function' ? lahim(valitudKoht()) : null); k.setAttribute('role', 'slider'); k.tabIndex = 0; k.setAttribute('aria-label', en ? 'Average temperature by year' : 'Keskmine temperatuur aastate kaupa'); k.setAttribute('aria-valuemin', ALGUS); k.setAttribute('aria-valuemax', LOPP); seis();
  k.addEventListener('pointerdown', naita); k.addEventListener('pointermove', naita); for (const q of ['pointerup', 'pointercancel', 'pointerleave']) k.addEventListener(q, e => { if (e.pointerType !== 'mouse') lahti(q === 'pointercancel' ? .3 : 4); else if (q !== 'pointerup') lahti(2.5); });
  k.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10, Home: -N, End: N }[e.key]; if (!n) return; e.preventDefault(); vali((valik ?? N - 1) + n); });
  new IntersectionObserver(e => { nahtav = e[0].isIntersecting; if (nahtav) kaivita(); }).observe(k); document.addEventListener('visibilitychange', kaivita); vaikne.addEventListener?.('change', kaivita);
  document.fonts.load('800 17px Bricolage').catch(() => 0).then(() => { sea(); new ResizeObserver(sea).observe(pea); /* seisu rida ja alustuse kast ilmuvad hiljem */ for (const q of pea.querySelectorAll('#esiseis, #alustus')) new ResizeObserver(ristid).observe(q); });
})();
