// Foto suumimine: ratas, kaks sõrme, topeltpuudutus, nupud ja klahvid. Lähemal laetakse Fotolaost täissuuruses pildi tükid (256 × 256).
// d: aken, pilt: tavaline foto (umbes 1920 px), laud: lõuend selle peal, lukka(±1): järgmine või eelmine foto, muutus({s, max}): nuppude seis
function suumija(d, pilt, laud, lukka, muutus) {
  const c = laud.getContext('2d'), rahulik = matchMedia('(prefers-reduced-motion:reduce)'), sormed = new Map(), kinni = (v, a, b) => Math.max(a, Math.min(b, v));
  let B = 0, H = 0, T = 1, w = 0, h = 0, ala = 0, s = 1, x = 0, y = 0;      // akna mõõt, ekraani tihedus, mahutatud foto mõõt, alumise riba koht, suurendus ja nihe keskkohast
  let siht = null, hoog = null, kaader = 0, eelmine = 0, tee = '', suurus = null, tukid = new Map(), ootel = 0, kord = 0, pole = false, ankur = null;
  const max = () => { const n = suurus ? 1.5 * suurus.W : tee && !pole ? 6300 : 2 * pilt.naturalWidth; return w ? Math.max(4, n / (w * T)) : 1; };
  const teata = () => { d.classList.toggle('suumis', s > 1.001); muutus({ s: siht?.s ?? s, max: max() }); };
  function moot() {
    B = d.clientWidth; H = d.clientHeight; T = Math.min(devicePixelRatio || 1, 2); laud.width = B * T; laud.height = H * T; const k = pilt.naturalWidth ? Math.min(B / pilt.naturalWidth, H / pilt.naturalHeight) : 0; w = pilt.naturalWidth * k; h = pilt.naturalHeight * k;
    const r = d.querySelector('.v-all')?.getBoundingClientRect(); ala = r ? Math.max(0, H - r.top + 12) : 0; piira(); joonista();
  }
  function piira() { const px = Math.max(0, (w * s - B) / 2), yle = Math.max(0, h * s - H), a = Math.min(ala, yle); x = kinni(x, -px, px); y = kinni(y, -yle / 2 - a, yle / 2); }
  /** Foto punkt (ux, uy) tuleb ekraani punkti (px, py) alla, mõlemad mõõdetud keskkohast. Kui serv ette tuleb, jõuab ta sinna suumi lõpuks. */
  function suumi(uus, { px, py, ux, uy }) { s = kinni(uus, 1, max()); if (s < 1.002) s = 1; x = px - ux * s; y = py - uy * s; piira(); }
  function kohta(uus, px = 0, py = 0) {
    if (!w) return; hoog = null; uus = kinni(uus, 1, max()); const nyyd = performance.now(); if (!ankur || nyyd - ankur.t > 500 || Math.hypot(px - ankur.px, py - ankur.py) > 3) ankur = { px, py, ux: (px - x) / s, uy: (py - y) / s }; ankur.t = nyyd;
    if (rahulik.matches) suumi(uus, ankur); else siht = { ...ankur, s: uus }; kaivita();
  }
  const kaivita = () => { teata(); if (!kaader) { eelmine = performance.now(); kaader = requestAnimationFrame(samm); } };
  function samm(t) {
    const dt = Math.min(.05, Math.max(0, t - eelmine) / 1000); eelmine = t; kaader = 0; let veel = false;
    if (siht) { const l = Math.log(siht.s / s), u = Math.abs(l) < .004 ? siht.s : s * Math.exp(l * (1 - Math.exp(-dt * 13))); suumi(u, siht); if (u === siht.s) siht = null; else veel = true; }
    if (hoog) { x += hoog.x * dt; y += hoog.y * dt; const k = Math.exp(-dt * 5); hoog.x *= k; hoog.y *= k; piira(); if (Math.hypot(hoog.x, hoog.y) < 12) hoog = null; else veel = true; }
    if (joonista()) veel = true; teata(); if (veel) kaivita();
  }
  /** Tõene, kui mõni tükk alles ilmub ja vaja on veel üht kaadrit. */
  function joonista() {
    c.setTransform(T, 0, 0, T, 0, 0); c.clearRect(0, 0, B, H); if (s === 1 || !w) return false;
    const X = B / 2 + x - w * s / 2, Y = H / 2 + y - h * s / 2; let ilmub = false; c.fillStyle = '#0b0f2d'; c.fillRect(0, 0, B, H); c.imageSmoothingQuality = 'medium'; c.drawImage(pilt, X, Y, w * s, h * s); if (!suurus) { if (tee && suurus === null) loeSuurus(); return false; }
    const m = w * s / suurus.W, nyyd = performance.now(), z = tase();
    for (const k of [...tukid.values()].filter(k => k.on && k.z <= z).sort((a, b) => a.z - b.z)) {
      const u = 2 ** (suurus.z - k.z) * m, kx = X + k.x * 256 * u, ky = Y + k.y * 256 * u, kw = k.i.naturalWidth * u, kh = k.i.naturalHeight * u; if (kx > B || ky > H || kx + kw < 0 || ky + kh < 0) continue;
      const a = rahulik.matches ? 1 : Math.min(1, (nyyd - k.on) / 180); if (a < 1) ilmub = true; c.globalAlpha = a; c.drawImage(k.i, kx, ky, kw + .6, kh + .6);
    }
    c.globalAlpha = 1; clearTimeout(ootel); ootel = setTimeout(lae, 110); return ilmub;
  }
  /** Kui terav tase on praegu vaja; 0 = tavalisest fotost piisab. */
  const tase = () => { const vaja = w * s * T; return vaja < pilt.naturalWidth * 1.15 ? 0 : kinni(suurus.z + Math.ceil(Math.log2(vaja / suurus.W) - .35), 9, suurus.z); };
  const tykk = (z, i, j) => new Promise(ok => { const p = new Image(); p.onload = () => ok(p.naturalWidth > 1 ? p : null); p.onerror = () => ok(null); p.src = `${tee}/${z}/${i}_${j}.jpg`; });
  /** Täissuuruses laius selgub servatükkidest: tase 9 ütleb umbkaudse, kõige teravam täpse. Puuduva tüki asemel annab Fotoladu 1 × 1 pildi. */
  async function loeSuurus() {
    suurus = false; const minu = kord; let v = 0; for (let i = 0; i < 6; i++) { const p = await tykk(9, i, 0); if (minu !== kord) return; if (!p) break; v = i * 256 + p.naturalWidth; if (p.naturalWidth < 256) break; } if (!v) { pole = true; return; }
    for (let z = 13; z > 10; z--) { const l = v * 2 ** (z - 9); for (const i of new Set([Math.floor((l + 8) / 256), Math.floor((l - 24) / 256)])) { const p = await tykk(z, i, 0); if (minu !== kord) return; if (p) { suurus = { W: i * 256 + p.naturalWidth, z }; suurus.H = suurus.W * pilt.naturalHeight / pilt.naturalWidth; return kaivita(); } } } pole = true;
  }
  function lae() {
    if (!suurus || s === 1 || !d.open) return; const z = tase(); if (!z) return; const k = 256 * 2 ** (suurus.z - z) * w * s / suurus.W, X = B / 2 + x - w * s / 2, Y = H / 2 + y - h * s / 2, vaja = [], viimane = v => Math.ceil(v / 2 ** (suurus.z - z) / 256) - 1;
    for (let j = Math.max(0, Math.floor(-Y / k)); j <= Math.min(viimane(suurus.H), Math.floor((H - Y) / k)); j++) for (let i = Math.max(0, Math.floor(-X / k)); i <= Math.min(viimane(suurus.W), Math.floor((B - X) / k)); i++) vaja.push([Math.hypot(X + (i + .5) * k - B / 2, Y + (j + .5) * k - H / 2), i, j]);
    const alles = new Set(vaja.map(([, i, j]) => `${z}/${i}/${j}`)); for (const [n, t] of tukid) if (!alles.has(n) && (!t.on || tukid.size > 220)) { t.i.onload = null; if (!t.on) t.i.src = ''; tukid.delete(n); }
    for (const [, i, j] of vaja.sort((a, b) => a[0] - b[0])) { const n = `${z}/${i}/${j}`; if (tukid.has(n)) continue; const t = { z, x: i, y: j, i: new Image(), on: 0 }; tukid.set(n, t); t.i.onload = () => { if (t.i.naturalWidth > 1) { t.on = performance.now(); kaivita(); } }; t.i.src = `${tee}/${z}/${i}_${j}.jpg`; }
  }
  const koht = e => [e.clientX - B / 2, e.clientY - H / 2]; let algus = null, puude = null, kaks = null, jalg = [];
  const paar = () => { const [a, b] = [...sormed.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, k: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1 }; };
  pilt.addEventListener('pointerdown', e => { if (e.button) return; pilt.setPointerCapture(e.pointerId); const p = koht(e); sormed.set(e.pointerId, p); siht = hoog = ankur = null; jalg = []; if (sormed.size === 1) algus = { p, t: e.timeStamp, s }; else algus = null; kaks = null; if (sormed.size === 2) { const n = paar(); kaks = { k: n.k, s, ux: (n.x - x) / s, uy: (n.y - y) / s }; } });
  pilt.addEventListener('pointermove', e => {
    const v = sormed.get(e.pointerId); if (!v) return; const p = koht(e); sormed.set(e.pointerId, p);
    if (sormed.size === 2 && kaks) { const n = paar(); suumi(kaks.s * n.k / kaks.k, { px: n.x, py: n.y, ux: kaks.ux, uy: kaks.uy }); kaivita(); }
    else if (sormed.size === 1 && s > 1) { x += p[0] - v[0]; y += p[1] - v[1]; piira(); jalg.push([e.timeStamp, ...p]); if (jalg.length > 6) jalg.shift(); kaivita(); }
  });
  const lahti = e => {
    const v = sormed.get(e.pointerId); if (!v) return; sormed.delete(e.pointerId); kaks = null; if (s < 1.04 && s > 1) kohta(1); if (sormed.size) { jalg = []; return; }
    const a = algus, p = koht(e); algus = null; if (e.type === 'pointercancel' || !a) return; const dx = p[0] - a.p[0], dy = p[1] - a.p[1];
    if (Math.hypot(dx, dy) < 10) { if (e.timeStamp - a.t > 400) return; if (puude && e.timeStamp - puude.t < 340 && Math.hypot(p[0] - puude.p[0], p[1] - puude.p[1]) < 32) { puude = null; kohta(s > 1.2 ? 1 : 3, ...p); } else puude = { p, t: e.timeStamp }; return; }
    puude = null; if (a.s === 1 && s === 1) { if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) lukka(dx < 0 ? 1 : -1); return; }
    const [f] = jalg, l = jalg.at(-1); if (f && l[0] - f[0] > 12 && e.timeStamp - l[0] < 60 && !rahulik.matches) { hoog = { x: (l[1] - f[1]) / (l[0] - f[0]) * 1000, y: (l[2] - f[2]) / (l[0] - f[0]) * 1000 }; kaivita(); }
  };
  pilt.addEventListener('pointerup', lahti); pilt.addEventListener('pointercancel', lahti); pilt.addEventListener('dragstart', e => e.preventDefault());
  d.addEventListener('wheel', e => { e.preventDefault(); if (e.target !== pilt || !w) return; const k = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode ? 300 : 1); kohta((siht?.s ?? s) * Math.exp(-kinni(k, -240, 240) * (e.ctrlKey ? .01 : .0022)), ...koht(e)); }, { passive: false });
  new ResizeObserver(() => { if (d.open) moot(); }).observe(d);
  return {
    /** Uus foto: algab tervikuna. paanid = täissuuruses tükkide aadress või tühi. */
    uus(paanid = '') { kord++; for (const t of tukid.values()) { t.i.onload = null; if (!t.on) t.i.src = ''; } tukid.clear(); clearTimeout(ootel); tee = paanid; suurus = null; s = 1; x = y = w = h = 0; siht = hoog = ankur = null; pole = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, laud.width, laud.height); teata(); },
    valmis() { moot(); teata(); }, juurde: k => kohta((siht?.s ?? s) * k), tervik: () => kohta(1), nihuta(dx, dy) { if (s === 1) return false; hoog = siht = ankur = null; x += dx; y += dy; piira(); kaivita(); return true; }, seis: () => ({ s, x, y, max: max(), suurus, tukke: [...tukid.values()].filter(t => t.on).length })
  };
}
