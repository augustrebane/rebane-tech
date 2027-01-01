// Aururong, mis sõidab kaardil mööda joont, ja 1930. aastate kaart selle all. Teksti siin ei ole, seepärast ei ole ka ingliskeelset koopiat.
/** Joon, millel saab küsida kohta meetrites algusest. Enne algust ja pärast lõppu läheb joon otse edasi, nii mahub rong ka lõppjaama. P: [[x, y]] (L-EST97). */
const teekond = P => {
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const koht = s => { let a = 1, b = P.length - 1; while (a < b) { const k = a + b >> 1; if (S[k] < s) a = k + 1; else b = k; } const f = (s - S[a - 1]) / (S[a] - S[a - 1] || 1), [x, y] = P[a - 1]; return [x + (P[a][0] - x) * f, y + (P[a][1] - y) * f]; };
  return { P, S, pikk: S.at(-1), koht, lahim: (x, y) => { let v = [1e18, 0]; for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, f = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(x - ax - f * dx, y - ay - f * dy); if (d < v[0]) v = [d, S[i - 1] + f * (S[i] - S[i - 1])]; } return v; } };
};
/** Rong kaardil `m`: pealtvaates vedur, tender ja kolm vagunit, mis painduvad koos teega. `sea(teekond, s)` paneb veduri nina kohale s, `suits(dt)` laseb korstnast tossu, `peida()` võtab rongi ära. */
function rongiks(m) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'rongilava'; c.setAttribute('aria-hidden', 'true'); m.getCanvas().after(c);
  let T = null, PAIK = [], s = 0, kus = 0, dpr = 1, pausil = 0; const TOSS = [], tuust = (() => { const k = document.createElement('canvas'), q = k.getContext('2d'); k.width = k.height = 64; const r = q.createRadialGradient(28, 26, 2, 32, 32, 31); r.addColorStop(0, '#fff'); r.addColorStop(.55, 'rgba(238,241,248,.9)'); r.addColorStop(.8, 'rgba(176,184,205,.5)'); r.addColorStop(1, 'rgba(150,160,186,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return k; })();
  const moodus = () => { dpr = Math.min(devicePixelRatio, 2); const e = m.getCanvas(); c.width = Math.round(e.clientWidth * dpr); c.height = Math.round(e.clientHeight * dpr); c.style.width = e.clientWidth + 'px'; c.style.height = e.clientHeight + 'px'; }; moodus(); m.on('resize', () => { moodus(); joonista(); });
  const suurus = () => Math.max(.5, Math.min(1.08, .5 + (m.getZoom() - 8) * .165)), mpx = () => 78271.517 * Math.cos(m.getCenter().lat * Math.PI / 180) / 2 ** m.getZoom(), ekraanil = (x, y) => { const p = m.project(LEST.ll(x, y)); return [p.x, p.y]; };
  const kast = (x, y, w, h, r, v) => { g.fillStyle = v; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  /* Osad on joonistatud ninaga paremale, 0 on osa keskel */
  const kere = (w, h, r) => { g.shadowColor = 'rgba(11,15,45,.45)'; g.shadowBlur = 7 * dpr; g.shadowOffsetY = 2.5 * dpr; kast(-w / 2 - 1.6, -h / 2 - 1.6, w + 3.2, h + 3.2, r, '#fff'); g.shadowColor = 'transparent'; };
  const OSAD = [
    [35, () => { kere(35, 13, [5, 7, 7, 5]); kast(-17.5, -6.5, 35, 13, [3, 6, 6, 3], '#1b2347'); kast(-5, -4.3, 20, 8.6, 4, '#343f70'); kast(-5, -3.2, 20, 2.4, 1.2, '#6d79ab'); for (const x of [0, 6]) kast(x, -4.5, 1.5, 9, .7, '#d8a24a'); g.fillStyle = '#0b0f2d'; g.beginPath(); g.arc(11.2, 0, 2.7, 0, 7); g.fill(); kast(-17.5, -7.2, 11.5, 14.4, 2.4, '#e0621c'); kast(-16, -5.6, 8.5, 2.1, 1, '#ff9a5c'); kast(15.6, -2, 2.6, 4, 1.3, '#ffe9a8'); }],
    [13, () => { kere(13, 12, 3); kast(-6.5, -6, 13, 12, 2, '#1b2347'); kast(-4.6, -4.2, 9.2, 8.4, 1.6, '#090c22'); g.fillStyle = '#39416a'; for (const [x, y] of [[-2, -1.5], [1.5, 1.6], [2, -2], [-1.5, 2]]) { g.beginPath(); g.arc(x, y, 1.1, 0, 7); g.fill(); } }],
    ...[0, 1, 2].map(() => [30, () => { kere(30, 12.4, 3.4); kast(-15, -6.2, 30, 12.4, 2.4, '#1d4a38'); kast(-13.6, -4.6, 27.2, 9.2, 2.8, '#2f7257'); kast(-13.6, -1.1, 27.2, 2.2, 1, '#5fa583'); for (const x of [-8, 0, 8]) kast(x - 1.3, -2, 2.6, 4, 1.1, '#f2e6c4'); }]),
  ];
  function joonista() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); if (!T) return; const k = suurus(), mp = mpx(); let taga = kus = Math.max(s, OSAD.reduce((l, [w]) => l + w + 3.4, 0) * k * mp);   // alguses seisab terve rong juba rööbastel
    const paik = OSAD.map(([w]) => { const a = ekraanil(...T.koht(taga)), b = ekraanil(...T.koht(taga - w * k * mp)); taga -= (w + 3.4) * k * mp; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], a[0] - b[0])]; });
    PAIK = paik; const suits = ees => { g.setTransform(dpr, 0, 0, dpr, 0, 0); for (const q of TOSS) { const e = q.t / q.elu; if (e < .045 !== ees) continue; const [x, y] = ekraanil(q.x, q.y), r = (4 + 19 * Math.sqrt(e)) * k; g.globalAlpha = Math.min(1, e * 9) * (1 - e) ** 1.3 * .95; g.drawImage(tuust, x - r + q.dx * e, y - r - (14 + 26 * e) * e * k, 2 * r, 2 * r); } g.globalAlpha = 1; };
    suits(false); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.strokeStyle = '#1b2347'; g.lineWidth = 2.2 * k; g.beginPath(); paik.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    for (let i = OSAD.length - 1; i >= 0; i--) { const [x, y, n] = paik[i]; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(x, y); g.rotate(n); g.scale(k, k); OSAD[i][1](); } suits(true);   // vana toss jääb vagunite alla, et rong oleks näha
  }
  m.on('render', joonista);
  return { sea: (t, uus) => { if (t !== T) TOSS.length = 0; T = t; s = uus; }, joonista, /** Kas punkt ekraanil on rongi peal. */ tabab: p => !!T && PAIK.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < 24), peida: () => { T = null; TOSS.length = 0; joonista(); },
    /** Annab `true`, kuni õhus on tossu. */ suits: (dt, kiirus) => { for (const q of TOSS) q.t += dt; while (TOSS[0]?.t > TOSS[0]?.elu) TOSS.shift(); pausil -= dt; if (T && kiirus && pausil < 0) { const [x, y] = T.koht(kus - 6.3 * suurus() * mpx()); TOSS.push({ x, y, t: 0, elu: 1.9 + Math.random() * .9, dx: 16 + Math.random() * 22 }); pausil = .07; } return TOSS.length > 0; } };
}
/** Maa- ja Ruumiameti pilt, mille keskel on koht (x, y): `vana` on 1930. aastate kaart, muidu tänane ortofoto. Pilt katab `m` meetrit laiust ja on `w` × `h` pikslit. */
const maapilt = (x, y, vana, m = 1200, w = 960, h = 720) => `https://kaart.maaamet.ee/wms/${vana ? 'ajalooline' : 'fotokaart'}?service=WMS&version=1.1.1&request=GetMap&styles=&srs=EPSG:3301&layers=${vana ? 'ew_200T,ew_50T' : 'EESTIFOTO'}&bbox=${[x - m / 2, y - m * h / w / 2, x + m / 2, y + m * h / w / 2].map(Math.round)}&width=${w}&height=${h}&format=image/jpeg`;
/** 1930. aastate Eesti kaart (Maa- ja Ruumiamet) kaardikihina `vana`: kaugemalt 1:200 000, päris lähedalt 1:50 000 seal, kus seda on. Teenus annab pilte ainult L-EST97 ruutudena, seepärast pöörame iga pildi siin veebikaardi ruudu järgi paika. */
const VANAD = new Map(), VANASUUM = [5, 13], VANAALUS = 8;
const vanaSuum = z => Math.max(VANASUUM[0], Math.min(VANASUUM[1], Math.round(z)));
/** Ruudu nurgad ja pilt, mis selle katab: { N, x0, y1, mp, pilt }. Meeles on teenuse enda pildid, sest pööratud pilt võtab mitu korda rohkem mälu. */
function vanaPilt(z, x, y) {
  const v = `${z}/${x}/${y}`; if (VANAD.has(v)) return VANAD.get(v); const W = 1024, n = 2 ** z, nurk = (i, j) => LEST.xy(i / n * 360 - 180, Math.atan(Math.sinh(Math.PI * (1 - 2 * j / n))) * 180 / Math.PI);
  const N = [nurk(x, y), nurk(x + 1, y), nurk(x, y + 1), nurk(x + 1, y + 1)], X = N.map(p => p[0]), Y = N.map(p => p[1]), x0 = Math.min(...X), y1 = Math.max(...Y), mp = Math.hypot(N[1][0] - N[0][0], N[1][1] - N[0][1]) / W, w = Math.ceil((Math.max(...X) - x0) / mp), h = Math.ceil((y1 - Math.min(...Y)) / mp);
  const kysi = () => fetch('https://kaart.maaamet.ee/wms/ajalooline?' + new URLSearchParams({ service: 'WMS', version: '1.1.1', request: 'GetMap', styles: '', srs: 'EPSG:3301', layers: z > 12 ? 'ew_200T,ew_50T' : 'ew_200T', bbox: [x0, y1 - h * mp, x0 + w * mp, y1].join(), width: w, height: h, format: 'image/jpeg' }), { signal: AbortSignal.timeout(25000) }).then(r => { if (!r.ok || !r.headers.get('content-type')?.startsWith('image')) throw Error('vana kaart'); return r.blob(); });
  const p = kysi().catch(() => new Promise(ok => setTimeout(ok, 1500)).then(kysi)).then(pilt => ({ N, x0, y1, mp, pilt }));   // kaart ei küsi puuduvat ruutu ise uuesti
  VANAD.set(v, p); if (VANAD.size > 90) VANAD.delete(VANAD.keys().next().value); p.catch(() => VANAD.delete(v)); return p;
}
/** Pöörab pildi ruudu järgi paika. Vana kaardi servast väljas on teenuse pilt puhasvalge: see läheb läbipaistvaks, et seal paistaks tänane kaart. */
async function vanaRuuduks(z, x, y) {
  const { N, x0, y1, mp, pilt } = await vanaPilt(z, x, y), W = 1024, P = N.slice(0, 3).map(([a, b]) => [(a - x0) / mp, (y1 - b) / mp]), [a, b, c, d] = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[2][0] - P[0][0], P[2][1] - P[0][1]], D = a * d - b * c, k = document.createElement('canvas'), g = k.getContext('2d', { willReadFrequently: z < 13 }); k.width = k.height = W;
  const b0 = await createImageBitmap(pilt); g.setTransform(W * d / D, -W * b / D, -W * c / D, W * a / D, W * (c * P[0][1] - d * P[0][0]) / D, W * (b * P[0][0] - a * P[0][1]) / D); g.drawImage(b0, 0, 0); b0.close();
  if (z < 13) { const I = g.getImageData(0, 0, W, W), A = I.data; let n = 0; for (let i = 0; i < A.length; i += 4) if (A[i] > 251 && A[i + 1] > 251 && A[i + 2] > 251) { A[i + 3] = 0; n++; } if (n > 2000) g.putImageData(I, 0, 0); }
  return createImageBitmap(k);
}
/** Küsib ette ruudu, kuhu see koht selles suumis jääb. */
const vanaRuut = (lon, lat, z) => { const n = 2 ** z, r = lat * Math.PI / 180; vanaPilt(z, Math.floor((lon + 180) / 360 * n), Math.floor((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * n)).catch(() => {}); };
/** Kaks kihti: `vana-alus` on kogu aeg sama jäme pilt, et suumides ei paistaks vahepeal tänane kaart, `vana` selle peal läheb suumiga teravamaks. */
function vanaKaardiks(m, enne) {
  try { maplibregl.addProtocol('vana', async ({ url }) => ({ data: await vanaRuuduks(...url.slice(7).split('/').map(Number)) })); } catch { /* juba olemas */ }
  for (const [id, a, b] of [['vana-alus', VANAALUS, VANAALUS], ['vana', ...VANASUUM]]) { m.addSource(id, { type: 'raster', tiles: ['vana://{z}/{x}/{y}'], tileSize: 512, minzoom: a, maxzoom: b, bounds: [21.7, 57.45, 28.3, 59.75] }); m.addLayer({ id, type: 'raster', source: id, layout: { visibility: 'none' }, paint: { 'raster-fade-duration': 300 } }, enne); }
}
