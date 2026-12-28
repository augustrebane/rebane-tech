// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Öötaeva pimedus: NASA satelliidi öised tuled 2025.–2026. aasta sügisest (heledus.bin ja pildid tehtud ette), tähed Yale'i heledate tähtede kataloogist
/* Kuidas pimedus arvutatakse: 58 lumeta öö mediaan tulede kiirgusest (NASA Black Marble, 300–600 m ruut) → iga tule kuma levib kaugusega kahanedes kuni 300 km kaugusele (Duriscoe jt 2018, kaugussõltuvus tabelist 2)
 * → kui mitu korda on taevas seniidis loomulikust heledam. heledus.bin on 1 km ruudustik: bait = (log10(kordi) + 2,5) · 50. Linna keskel on viga suurim, sest satelliit ei näe tänavavalgusti all seisja pimestust. */
const HV = { x: 365500, y: 6370500, w: 380, h: 275 }, PIIRID = [10, 4, 1, .3, .1], NAIDE = { t: 'Tallinn Old Town', x: 542300, y: 6589200, naide: true };
const KLASS = [['very bright', 'No Milky Way', 'Only the brighter stars are visible.', '#ffe2ae', '#241600'], ['bright', 'No Milky Way', 'The big constellations are visible.', '#f0a35c', '#241600'], ['dim', 'The Milky Way is barely there', 'You see it best in autumn, overhead.', '#a64f70', '#fff'], ['quite dark', 'The Milky Way is visible', 'The glow of towns shows above the horizon.', '#6a57b4', '#fff'], ['dark', 'The Milky Way is clearly visible', 'The glow of towns stays near the horizon.', '#3d3f9c', '#fff'], ['truly dark', 'The Milky Way is bright', 'The sky is full of stars.', '#1a2263', '#fff']];
// Kohad, kuhu pääseb ka öösel ja kus taevas on päris pime. Saarele, kuhu autoga ei saa, juhatame ainult lähedalt
const PIMEDAD = [['Soomaa', 25.032, 58.431], ['Männikjärve raba', 26.247, 58.876], ['Ähijärv', 26.505, 57.713], ['Loona', 22.020, 58.333], ['Kõpu', 22.200, 58.916], ['Ristna', 22.055, 58.940], ['Peraküla', 23.624, 59.208], ['Põõsaspea neem', 23.508, 59.229], ['Keemu', 23.674, 58.746], ['Penijõe', 23.815, 58.713], ['Haeska', 23.666, 58.803], ['Mukri raba', 24.984, 58.728], ['Tuhu raba', 23.910, 58.569], ['Nigula raba', 24.656, 58.006], ['Kabli rand', 24.447, 58.014], ['Altja', 26.110, 59.580], ['Kauksi rand', 27.273, 58.995], ['Remniku', 27.528, 59.028], ['Paganamaa', 26.835, 57.598], ['Suur Munamägi', 27.060, 57.714], ['Sõrve säär', 22.055, 57.910], ['Panga pank', 22.290, 58.569], ['Koguva', 23.084, 58.595], ['Tahkuna', 22.586, 59.091], ['Kassari', 22.830, 58.791], ['Järvselja', 27.313, 58.262], ['Mehikoorma', 27.471, 58.236], ['Virtsu', 23.539, 58.574], ['Nohipalo', 27.348, 57.956], ['Avinurme', 26.863, 58.985], ['Simuna', 26.401, 59.045], ['Kalma rand', 26.957, 58.880], ['Kurgja', 25.258, 58.664], ['Kivi-Vigala', 24.366, 58.713], ['Vastse-Roosa', 26.661, 57.573], ['Rumpo', 23.263, 58.973, 1], ['Kihnu', 23.971, 58.097, 1], ['Ruhnu', 23.260, 57.801, 1]];
const NAITED = [['Tallinn Old Town', 24.745, 59.439], ['Tartu city centre', 26.722, 58.380], ['Otepää', 26.497, 58.058], ['Käsmu', 25.919, 59.604], ['Soomaa', 25.032, 58.431], ['Kõpu lighthouse', 22.200, 58.916]];
let m, siin, nool, pimeM, oma = false, kirjuta = () => {}, HEL, W, koht2, vaade = 0, nr = 0, vaadatud;
const hash = () => { if (oma) history.replaceState(null, '', '#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y)].join('|'))); };
const pikk = k => k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y);

/** Mitu korda on taevas pea kohal loomulikust heledam (tehisvalgus jagatud loodusliku taustaga), ruutude vahel sujuvalt. */
function heledus(x, y) {
  const fx = Math.max(0, Math.min(HV.w - 1.001, (x - HV.x) / 1000)), fy = Math.max(0, Math.min(HV.h - 1.001, (y - HV.y) / 1000)), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, q = (p, r) => HEL[(j + r) * HV.w + i + p];
  return 10 ** (((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b) / 50 - 2.5);
}
const klass = z => { const i = PIIRID.findIndex(p => z >= p); return i < 0 ? 5 : i; };
/** Nõrgim silmaga nähtav täht: taeva heledus tähesuurustes ruutsekundi kohta (loomulik 22,0) → piir Schaeferi valemiga. */
const piirsuurus = z => 7.93 - 5 * Math.log10(10 ** (4.316 - (22 - 2.5 * Math.log10(1 + z)) / 5) + 1);
const umbes = n => nf(n < 100 ? Math.round(n / 10) * 10 : n < 1000 ? Math.round(n / 50) * 50 : Math.round(n / 100) * 100);

/* Tähistaevas: päris tähed selles kohas ja sel kellaajal. Pilti saab külili lohistada */
const taevas = (() => {
  const R = Math.PI / 180, NIMED = [['Pole Star', 37.95, 89.26], ['Sirius', 101.29, -16.72], ['Vega', 279.23, 38.78], ['Capella', 79.17, 46], ['Arcturus', 213.92, 19.18], ['Pleiades', 56.75, 24.12]];
  const KUJUD = [['Big Dipper', [[206.89, 49.31], [200.98, 54.93], [193.51, 55.96], [183.86, 57.03], [178.46, 53.69], [165.46, 56.38], [165.93, 61.75], [183.86, 57.03]]], ['Cassiopeia', [[2.29, 59.15], [10.13, 56.54], [14.18, 60.72], [21.45, 60.24], [28.6, 63.67]]], ['Orion', [[88.79, 7.41], [81.28, 6.35], [83, -.3], [78.63, -8.2], [86.94, -9.67], [85.19, -1.94], [88.79, 7.41]]], ['', [[83, -.3], [84.05, -1.2], [85.19, -1.94]]]];
  const POHI = [9, 13, 38], HELE = [70, 60, 78], KUMA = [226, 146, 84], v0 = 30 * R, OW = 108, OH = 72, ILM = ['north', 'kirre', 'ida', 'kagu', 'south', 'edel', 'west', 'loe'];
  let c, g, o, og, I, W2 = 0, H2 = 0, dpr = 1, az = 180, aeg = 0, la = 58.6, lo = 25, z = 1, soov = 1, kuma = [], soovKuma = [], T, kaader = 0, lst = 0, animT = 0;
  const lind = (ra, de) => { const H = (lst - ra) * R, d = de * R, f = la * R, s = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H); return [Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f)), Math.asin(s)]; };
  const F = () => Math.max(W2 / 2, H2 * .72) / .98;
  /** Suund ja kõrgus → pildi koht; tagapool null. */
  const pilti = (a, h) => { const d = a - az * R, x = Math.cos(h) * Math.sin(d), y0 = Math.sin(h), z0 = Math.cos(h) * Math.cos(d), y = y0 * Math.cos(v0) - z0 * Math.sin(v0), w = z0 * Math.cos(v0) + y0 * Math.sin(v0); if (w < -.2) return null; const k = 2 / (1 + w) * F(); return [W2 / 2 + x * k, H2 / 2 - y * k]; };
  const sam = x => { const s = Math.sin(x * 127.1) * 43758.5453; return s - Math.floor(s); }, myra = x => { const i = Math.floor(x), f = x - i; return sam(i) + (sam(i + 1) - sam(i)) * f * f * (3 - 2 * f); };
  const metsa = d => { const q = ((d % 360) + 360) % 360, a = 1.1 + 1.5 * myra(q / 14) + .8 * myra(q / 5.1), t = q * 1.9 % 1; return a + (.5 + .9 * sam(Math.floor(q * 1.9))) * (1 - Math.abs(t * 2 - 1)); }, majad = d => { const q = ((d % 360) + 360) % 360, i = Math.floor(q / 5.5 + .4 * sam(Math.floor(q / 11))); return 1.6 + 5.2 * sam(i + 3) ** 1.6; };
  /** Linnutee heledus selles suunas: galaktiline laius ja pikkus, suur tume lõhe suvise taeva osas. */
  const linnutee = (a, h) => {
    const f = la * R, d = Math.asin(Math.sin(h) * Math.sin(f) + Math.cos(h) * Math.cos(f) * Math.cos(a)), H = Math.atan2(-Math.cos(h) * Math.sin(a), Math.sin(h) * Math.cos(f) - Math.cos(h) * Math.sin(f) * Math.cos(a)), ra = lst * R - H, p = 27.13 * R, u = ra - 192.86 * R, b = Math.asin(Math.sin(d) * Math.sin(p) + Math.cos(d) * Math.cos(p) * Math.cos(u)) / R, l = 122.93 - Math.atan2(Math.cos(d) * Math.sin(u), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.sin(p) * Math.cos(u)) / R;
    const t = .5 + .5 * Math.cos((l - 65) * R); let v = (.34 + .66 * t) * Math.exp(-((b / (8 + 3 * t)) ** 2)) * (.75 + .5 * myra(l / 7 + b / 11)); if (t > .55) v *= 1 - .55 * Math.exp(-(((b - 2 - 2 * Math.sin(l / 9)) / 2.6) ** 2)) * (t - .55) * 2.2; return v;
  };
  const ohus = (mg, h) => mg + .2 * (1 / (Math.sin(h) + .50572 * (h / R + 6.07995) ** -1.6364) - 1); // madalal neelab õhk osa tähevalgusest
  function joonista() {
    kaader = 0; if (!c || !W2) return; const nm = piirsuurus(z), t = Math.min(1, Math.log10(1 + z) / 1.4), lt = 1 / (1 + 3.2 * z), D = I.data; lst = tahetund(aeg, lo);
    for (let j = 0; j < OH; j++) for (let i = 0; i < OW; i++) { // taevataust väikese pildina, venitatakse suureks
      const x = ((i + .5) / OW - .5) * W2 / F(), y = -((j + .5) / OH - .5) * H2 / F(), r2 = (x * x + y * y) / 4, w = (1 - r2) / (1 + r2), k = 2 / (1 + w), X = x / k, Y = y / k, h = Math.asin(Math.max(-1, Math.min(1, Y * Math.cos(v0) + w * Math.sin(v0)))), a = Math.atan2(X, w * Math.cos(v0) - Y * Math.sin(v0)) + az * R, hd = Math.max(0, h / R);
      const q = ((a / R / 15) % 24 + 24) % 24, i0 = Math.floor(q) % 24, ku = (kuma[i0] ?? 0) + ((kuma[(i0 + 1) % 24] ?? 0) - (kuma[i0] ?? 0)) * (q % 1), kk = Math.min(.85, ku * (.75 * Math.exp(-hd / 7) + .25 * Math.exp(-hd / 24))), mw = lt > .04 ? linnutee(a, h) * lt * (1 - Math.exp(-hd / 12)) : 0, oh = .16 * Math.exp(-hd / 10), p = 4 * (j * OW + i);
      for (let n = 0; n < 3; n++) { let v = POHI[n] + (HELE[n] - POHI[n]) * t + [16, 26, 34][n] * oh; v += (KUMA[n] - v) * kk; D[p + n] = v + mw * [92, 98, 128][n]; } D[p + 3] = 255; }
    og.putImageData(I, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(o, 0, 0, W2, H2);
    if (T) for (let i = 0; i < T.n; i++) {
      const mg = T.m[i]; if (mg > nm) break; const [a, h] = lind(T.r[i], T.d[i]); if (h <= 0) continue; const me = ohus(mg, h); if (me > nm) continue;
      const p = pilti(a, h); if (!p || p[0] < -4 || p[0] > W2 + 4 || p[1] < -4 || p[1] > H2) continue; const s = Math.max(.42, 1.75 - .27 * me); g.globalAlpha = Math.min(1, .28 + (nm - me) * .42) * Math.min(1, 1.1 - me * .075); const varv = T.v[i] > 1.1 ? '#ffd2a0' : T.v[i] > .6 ? '#fff0da' : T.v[i] < .02 ? '#cfe0ff' : '#ffffff';
      if (me < 1.6) { const hr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * 4); hr.addColorStop(0, 'rgba(255,255,255,.5)'); hr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hr; g.beginPath(); g.arc(p[0], p[1], s * 4, 0, 7); g.fill(); }
      g.fillStyle = varv; if (s < .8) g.fillRect(p[0] - s, p[1] - s, s * 2, s * 2); else { g.beginPath(); g.arc(p[0], p[1], s, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1; g.font = '600 12px Bricolage, system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 1; g.strokeStyle = 'rgba(200,212,255,.38)';
    const silt = (t2, x, y) => { const l = g.measureText(t2).width / 2 + 6; if (x < l || x > W2 - l || y < 14 || y > H2 - 30) return; g.fillStyle = 'rgba(9,13,38,.45)'; g.fillText(t2, x + .6, y + 1); g.fillStyle = 'rgba(222,230,255,.88)'; g.fillText(t2, x, y); };
    for (const [nimi, P] of KUJUD) { const Q = P.map(p => { const [a, h] = lind(...p); return h > R ? pilti(a, h) : null; }); g.beginPath(); let on = false; for (const q of Q) { if (!q) { on = false; continue; } on ? g.lineTo(...q) : g.moveTo(...q); on = true; } g.stroke(); const K = Q.filter(Boolean); if (nimi && K.length > 3) silt(nimi, K.reduce((s, q) => s + q[0], 0) / K.length, Math.max(...K.map(q => q[1])) + 18); }
    for (const [nimi, ...p] of NIMED) { const [a, h] = lind(...p), q = h > 3 * R && pilti(a, h); if (q) silt(nimi, q[0], q[1] - 9); }
    const linn = z > 2.5, prof = linn ? majad : metsa; g.beginPath(); g.moveTo(-20, H2 + 5); for (let d = -88; d <= 88; d += linn ? .5 : .4) { const q = pilti((az + d) * R, prof(az + d) * R); if (q) g.lineTo(...q); } g.lineTo(W2 + 20, H2 + 5); g.closePath(); g.fillStyle = linn ? '#0c0d1c' : '#050818'; g.fill();
    if (linn) for (let k = 0; k < 170; k++) { const d = k * 360 / 170 + sam(k) * 1.4, h = sam(k + 500) * 5; if (h > prof(d) - .8 || sam(k + 90) > .6) continue; const q = pilti(d * R, h * R); if (q && q[0] > 0 && q[0] < W2) { g.fillStyle = `rgba(255,205,130,${.35 + .5 * sam(k + 7)})`; g.fillRect(q[0], q[1], 2, 2.6); } }
    g.font = '700 12px Bricolage, system-ui, sans-serif'; g.fillStyle = 'rgba(222,230,255,.9)'; for (let k = 0; k < 8; k++) { const d = (((k * 45 - az) % 360) + 540) % 360 - 180; if (Math.abs(d) > 62) continue; const q = pilti((az + d) * R, 0); if (q && q[0] > 22 && q[0] < W2 - 22) g.fillText(ILM[k], q[0], H2 - 9); }
  }
  const varsti = () => { kaader ||= requestAnimationFrame(joonista); };
  const sulata = () => { cancelAnimationFrame(animT); const a = Math.log10(z), b = Math.log10(soov), k0 = [...kuma], t0 = performance.now(), ms = rahulik.matches ? 0 : 900, samm = t => { const f = ms ? Math.max(0, Math.min(1, (t - t0) / ms)) : 1, e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2; z = 10 ** (a + (b - a) * e); kuma = soovKuma.map((v, i) => (k0[i] ?? v) + (v - (k0[i] ?? v)) * e); joonista(); if (f < 1) animT = requestAnimationFrame(samm); }; animT = requestAnimationFrame(samm); };
  return {
    alusta(el) {
      c = el; g = c.getContext('2d'); o = document.createElement('canvas'); o.width = OW; o.height = OH; og = o.getContext('2d'); I = og.createImageData(OW, OH);
      const suurus = () => { const r = c.getBoundingClientRect(); if (!r.width) return; dpr = Math.min(2, devicePixelRatio || 1); W2 = r.width; H2 = r.height; c.width = Math.round(W2 * dpr); c.height = Math.round(H2 * dpr); joonista(); }; new ResizeObserver(suurus).observe(c); document.fonts?.ready.then(varsti);
      let x0 = null, a0; c.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; a0 = az; c.setPointerCapture(e.pointerId); c.classList.add('lohistab'); }); c.addEventListener('pointermove', e => { if (x0 === null) return; az = a0 - (e.clientX - x0) / F() / R; varsti(); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { x0 = null; c.classList.remove('lohistab'); });
      c.addEventListener('keydown', e => { const d = { ArrowLeft: -10, ArrowRight: 10 }[e.key]; if (d) { e.preventDefault(); az += d; varsti(); } });
    },
    tahed(b) { const n = b.byteLength / 6, v = new DataView(b); T = { n, r: new Float32Array(n), d: new Float32Array(n), m: new Float32Array(n), v: new Float32Array(n) }; for (let i = 0; i < n; i++) { T.r[i] = v.getUint16(i * 6, true) / 65535 * 360; T.d[i] = v.getInt16(i * 6 + 2, true) / 360; T.m[i] = v.getUint8(i * 6 + 4) / 28 - 2; T.v[i] = v.getInt8(i * 6 + 5) / 50; } },
    /** Vaatab taevast kohast [pikkus, laius] ajal t. Uue koha puhul pöörab Orioni või Suure Vankri poole, muidu läheb heledus sujuvalt üle. */
    vaata(p, t, zz, ku, uus) { [lo, la] = p; aeg = t; if (uus) { lst = tahetund(t, lo); const [a, h] = lind(84, 0); az = (h > 12 * R ? a : lind(185, 56)[0]) / R; } soov = zz; soovKuma = ku; if (uus) { cancelAnimationFrame(animT); z = zz; kuma = [...ku]; varsti(); } else sulata(); },
    /** Mitu tähte on kohas p ajal t üle silmapiiri ja piisavalt heledad. */
    loe(p, t, zz) { if (!T) return 0; const v = [la, lo, lst]; [lo, la] = p; lst = tahetund(t, lo); const nm = piirsuurus(zz); let n = 0; for (let i = 0; i < T.n && T.m[i] <= nm; i++) { const h = lind(T.r[i], T.d[i])[1]; if (h > 0 && ohus(T.m[i], h) <= nm) n++; } [la, lo, lst] = v; return n; },
  };
})();
/** Kui hele on silmapiir igas ilmakaares (24 suunda): taeva heledus 8, 16 ja 30 km kaugusel selles suunas. */
const kumad = k => Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180, z = [8, 16, 30].map((d, j) => heledus(k.x + d * 1000 * Math.sin(a), k.y + d * 1000 * Math.cos(a)) / (1 + j * .8)); return Math.max(0, Math.min(1, (Math.log10(Math.max(...z)) + 1) / 2.6)); });

/* Vastus */
const arvud = k => { const z = heledus(k.x, k.y); return { z, i: klass(z) }; };
function lahimPime(k) { const p = pikk(k); return PIMEDAD.map(([t, lon, lat, saar]) => ({ t, lon, lat, saar, km: kmVahe(p, [lon, lat]) })).filter(q => !q.saar || q.km < 14).sort((a, b) => a.km - b.km)[0]; }
/** Mis kell pilti näidatakse: praegu, kui on pime, muidu kell 23 või öö kõige pimedam aeg; suvel esimene pime öö. */
function pildiAeg([lo, la]) { const t = Date.now(), D = pimeAeg(t, la, lo, -12), P = D || pimedusTuleb(t, la, lo, -12); if (!P) return { t }; if (D && P.algus < t) return { t, D }; const [h, mi] = osad(P.algus), k = Math.round((P.algus + ((23 - h + 24) % 24 * 60 - mi) * 6e4) / 36e5) * 36e5; return { t: k > P.algus && k < P.lopp ? k : (P.algus + P.lopp) / 2, D }; }
function naita() {
  const p = pikk(siin), { z, i } = arvud(siin), A = pildiAeg(p), n = taevas.loe(p, A.t, z), [nimi, tee, jutt] = KLASS[i];
  $('pealkiri').textContent = siin.naide ? 'How dark is it above your home?' : `The sky here is ${nimi}`; $('alapealkiri').textContent = `${siin.naide ? 'Example: ' : ''}${siin.t}. On a clear night you can see about ${umbes(n)} stars.`;
  const v2 = i < 5 ? { ...koht2 } : { t: 'Tallinn Old Town', lon: 24.745, lat: 59.439 }; [v2.x, v2.y] = LEST.xy(v2.lon, v2.lat); const a2 = arvud(v2), n2 = taevas.loe([v2.lon, v2.lat], A.t, a2.z), V = vaade ? v2 : siin;
  $('vordlus').innerHTML = [siin.naide ? siin.t : 'Your place', v2.t].map((t, j) => `<button type="button" data-v="${j}" aria-pressed="${j === vaade}">${esc(t)}</button>`).join('');
  $('taevajutt').textContent = `${V.t}: about ${umbes(vaade ? n2 : n)} stars. ${A.D ? `This is how the sky looks ${Math.abs(A.t - Date.now()) < 6e4 ? 'now' : 'today at ' + kell(A.t)}` : `The nights are light at the moment. This is how the sky will look on ${paev(A.t)}`}, if there are no clouds and no moon. Drag the picture to look around.`; $('taevas').setAttribute('aria-label', `Starry sky: ${V.t}, about ${umbes(vaade ? n2 : n)} stars. Use the arrow keys to look around.`);
  taevas.vaata(pikk(V), A.t, vaade ? a2.z : z, kumad(V), vaadatud !== siin); vaadatud = siin;
  const vi = vaade ? a2.i : i; $('skaala').innerHTML = KLASS.map(([t, , , varv, kiri], j) => `<li style="--v:${varv};--k:${kiri}"${j === vi ? ' class="siin"' : ''}>${j === vi ? `<b>${t}</b>` : ''}</li>`).join(''); $('skaala').setAttribute('aria-label', `Darkness of the sky: ${KLASS[vi][0]}. Level ${vi + 1} of six, where six is the darkest.`);
  const F = [fakt('taht', '#5a4aa8', tee, `${jutt} ${z >= 1 ? `Overhead the sky is about ${nf(1 + z, z < 4 ? 1 : 0)} times brighter than without any lights.` : z >= .1 ? `Overhead, lights make the sky about ${nf(Math.round(z * 20) * 5)}% brighter.` : 'Lights make the sky here hardly any brighter.'}`)];
  F.push(i === 5 ? fakt('kuu', '#2f3a80', 'No need to look for a better place', 'Go outside, turn off the lights and let your eyes get used to the dark for 15 minutes.') : fakt('kuu', '#2f3a80', `Nearest truly dark place: ${koht2.t}`, `It is ${nf(koht2.km)} km away. There you can see about ${umbes(n2)} stars${n2 > n * 1.9 ? `, ${nf(n2 / n, n2 / n < 3 ? 1 : 0)} times more` : n2 < n * 1.15 ? '. The difference is small' : ''}. <button type="button" class="nupp vaikne vaike" data-pime>Show on map</button>`));
  F.push(taneOo(p)); $('info').innerHTML = F.join(''); $('lingid').innerHTML = siia(siin, ['virmalised', 'paike', 'vaade', 'loomad']); madal();
}
/** Täna öösel: millal on pime, selge ja kuuta. */
function taneOo([lo, la]) {
  const t = Date.now(), D = pimeAeg(t, la, lo, -12); if (!D) { const p = pimedusTuleb(t, la, lo, -12); return fakt('pilv', '#4a5f8c', 'Tonight is too light', p ? `Stars will be easier to see again from ${paev(p.algus)}.` : ''); }
  const a = Math.max(t, D.algus), k = kuu((a + D.lopp) / 2, la, lo), M = kuuMuutus(a, D.lopp, la, lo), ees = kuu(a, la, lo).korgus > -.6, kj = !ees && !M.length ? 'There is no moon in the sky.' : `The moon is ${nf(k.osa * 100)}% lit and ${M.length ? M.map(x => `${x.touseb ? 'rises' : 'sets'} at ${kell(x.t)}`).join(' and ') : D.algus < t ? 'is up until morning' : 'is up all night'}.${k.osa > .35 ? ' Moonlight hides the fainter stars.' : ''}`, pj = `It is dark ${kell(D.algus)}–${kell(D.lopp)}. `;
  if (!W) return fakt('pilv', '#4a5f8c', W === null ? 'Clouds not known' : 'Tonight', `${pj}${kj}${W === null ? ' The weather forecast is not responding. <button type="button" class="nupp vaikne vaike" data-ilm>Try again</button>' : ''}`);
  const H = []; for (let x = Math.ceil(a / TUND) * TUND; x <= D.lopp; x += TUND) H.push({ t: x, c: pilvAjal(W, 0, x), c2: pilvAjal(W, 1, x), k: kuu(x, la, lo).korgus > 0 && k.osa > .1 }); const sel = v => v !== null && v <= 40;
  const jada = f => { let b = [], j = []; for (const h of H) { if (f(h)) { j.push(h); if (j.length > b.length) b = j; } else j = []; } return b; }, vah = j => j.length > 1 ? `${taistund(j[0].t)}–${taistund(j.at(-1).t)}` : `around ${taistund(j[0].t)}`, selge = jada(h => sel(h.c)), hea = jada(h => sel(h.c) && !h.k);
  const seal = arvud(siin).i < 5 && H.filter(h => sel(h.c2)).length > H.filter(h => sel(h.c)).length + 2 ? ` ${koht2.t}: the sky is clearer there tonight.` : '';
  return fakt('pilv', '#4a5f8c', !H.length ? 'The night is almost over' : hea.length ? `Look tonight ${vah(hea)}` : selge.length ? `Clear tonight ${vah(selge)}` : 'Cloudy tonight', (hea.length ? 'That is when the sky is clear and there is no moon. ' : '') + pj + kj + seal);
}
const madal = () => { const h = Math.ceil($('alapealkiri').getBoundingClientRect().bottom - leht.getBoundingClientRect().top + 10); if (h > 50) leht.dataset.madal = h; };

/* Kaart */
function kaardile(lend = true) {
  if (!m) return; const i = arvud(siin).i; nool?.remove(); pimeM?.remove(); pimeM = null; nool = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true });
  if (i < 5) { const [x, y] = LEST.xy(koht2.lon, koht2.lat); pimeM = mark(m, x, y, { ikoon: 'taht', varv: '#4a55b0', nimi: `Nearest truly dark place: ${koht2.t}` }); }
  allikas(m, 'tee', FC(i < 5 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [pikk(siin), [koht2.lon, koht2.lat]] } }] : [])); if (lend) naitaMolemat(i);
}
const naitaMolemat = i => { const p = pikk(siin), q = i < 5 ? [koht2.lon, koht2.lat] : p; m.fitBounds([[Math.min(p[0], q[0]) - .12, Math.min(p[1], q[1]) - .05], [Math.max(p[0], q[0]) + .12, Math.max(p[1], q[1]) + .07]], { padding: varu(lai.matches ? 60 : 26), maxZoom: 9.4, duration: rahulik.matches ? 0 : 1100 }); };
async function vali(k, { lend = true } = {}) {
  siin = k; vaade = 0; hash(); koht2 = lahimPime(k); if (!HEL) return; const nr2 = ++nr, p = pikk(k); W = undefined; naita(); kaardile(lend);
  let w = null; try { w = await pilved([[p[1], p[0]], [koht2.lat, koht2.lon]]); } catch (e) { console.warn(e.message); } if (nr2 !== nr) return; W = w; $('info').lastElementChild.outerHTML = taneOo(p);
}
async function laeAndmed() {
  const v = async n => { const r = await fetch(n, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(n); return r.arrayBuffer(); };
  try { const [h, t] = await Promise.all([v('heledus.bin'), v('tahed.bin')]); HEL = new Uint8Array(h); taevas.tahed(t); $('pilt').hidden = false; return true; }
  catch (e) { console.warn(e.message); $('pilt').hidden = true; $('alapealkiri').textContent = 'The data did not arrive.'; $('info').innerHTML = '<p>The data could not be loaded. Check your connection.</p><button type="button" class="nupp" data-uuesti>Try again</button>'; return false; }
}

(async () => {
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { oma = true; leheKoht(1); vali(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); oma = true; leheKoht(1); vali(k); }), naide = ([t, lon, lat]) => { const [x, y] = LEST.xy(lon, lat); return { t, x, y, lon, lat }; };
  const [t, x, y] = decodeURIComponent(location.hash.slice(1)).split('|'); siin = NAIDE; if (+x && +y) { oma = true; siin = { t: t || 'Place on the map', x: +x, y: +y }; kirjuta(siin.t); } else meenuta(k => { oma = true; siin = k; kirjuta(k.t); });
  $('naited').innerHTML = NAITED.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join(''); $('naited').addEventListener('click', e => { const k = NAITED[e.target.dataset.i]; if (!k) return; oma = true; kirjuta(k[0]); document.querySelector('.sisu').scrollTop = 0; leheKoht(1); vali(naide(k)); });
  $('vordlus').addEventListener('click', e => { const v = e.target.dataset.v; if (v === undefined) return; vaade = +v; naita(); $('vordlus').children[v].focus({ preventScroll: true }); });
  $('info').addEventListener('click', async e => { const d = e.target.closest('button')?.dataset; if (!d) return; if ('pime' in d && m) { leheKoht(0); naitaMolemat(0); } else if ('ilm' in d) vali(siin, { lend: false }); else if ('uuesti' in d && await laeAndmed()) vali(siin); });
  leheKoht(1); taevas.alusta($('taevas')); const kohal2 = laeAndmed().then(ok => ok && vali(siin, { lend: false }));
  const kaart = await avaKaart({ asukoht: siit, keskel: [25, 58.8], suum: 6, oo: true }); kaart.setMinZoom(4.2); kaart.setMaxBounds([[13.5, 53.8], [37, 63]]); m = kaart; const S = m.getStyle().layers.find(l => l.type === 'symbol').id;
  if (oma) m.jumpTo({ center: pikk(siin), zoom: 8, padding: varu(20) }); else m.fitBounds([[21.6, 57.5], [28.3, 60.2]], { padding: varu(lai.matches ? 20 : 4), duration: 0 });
  const PILT = { kauge: [14.0625, 62.91523, 36.5625, 54.16243], eesti: [20.98389, 60.75916, 28.89404, 57.30279] };
  for (const [n, [w, no, e, s]] of Object.entries(PILT)) { m.addSource(n, { type: 'image', url: n + '.webp', coordinates: [[w, no], [e, no], [e, s], [w, s]] }); m.addLayer({ id: n, type: 'raster', source: n, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 9, 1, 13, .55], 'raster-fade-duration': 0 } }, S); }
  allikas(m, 'pimedad', FC(PIMEDAD.map(([t2, lon, lat]) => ({ type: 'Feature', properties: { t: t2 }, geometry: { type: 'Point', coordinates: [lon, lat] } })))); allikas(m, 'tee', FC([]));
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 2.5, 'line-opacity': .85, 'line-dasharray': [.1, 2.4] } }, S);
  m.addLayer({ id: 'pimedad', type: 'circle', source: 'pimedad', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 5.5, 2.6, 9, 6], 'circle-color': '#8f9cff', 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 5.5, .8, 9, 2] } });
  legend(m, [['punkt', '#ffe2ae', 'Lights of towns and roads'], ['punkt', '#6a4a78', 'Glow of lights in the sky'], ['punkt', '#8f9cff', 'Truly dark place'], ['taht', '#4a55b0', 'Nearest truly dark place'], ['kodu', '#f2701c', 'Your place']]);
  osutab(m, 'pimedad'); m.on('click', e => { const f = vajutatud(m, e.point, ['pimedad']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); const [lo, la] = f.geometry.coordinates; hypikaken(m, [lo, la], `${f.properties.t}: it is truly dark here. ${siin.naide ? siin.t : 'Your place'} on ${nf(kmVahe(pikk(siin), [lo, la]))} km away.`); });
  await kohal2; if (HEL) kaardile(oma); document.body.classList.add('valmis');
})();
