// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Muuseumide külastused maakonniti: maakonnad on pildid näituseseinal. Fail muuseumid.json (tooriistad/avaandmed/kultuur.py): aastal 16 kohta (Eesti ja 15 maakonda), igaühel [muuseume, esemeid tuhandetes, külastusi tuhandetes, külastusi 1000 elaniku kohta]
let D, A0, aasta, valitud = null, on, riba, L, SUURIM, PILDID = [], KOHAD = []; const nait = {}, NIMED = Object.values(MAAKOND), SEIN = [1, 10, 5, 0, 6, 2, 9, 4, 3, 8, 11, 13, 7, 12, 14];      // SEIN: maakonnad seinal ligikaudu läänest itta ja põhjast lõunasse
const kylastusi = v => { const t = k1(v / 1000); return `${t} ${t === '1' ? 'visit' : 'visits'} per resident`; };
function naita() {
  const T = D[aasta - A0], S = NIMED.map((n, i) => [T[i + 1][3] ?? 0, n, i]).sort((a, b) => b[0] - a[0]), e = T[0]; on = valitud ?? S[0][2]; const q = T[on + 1], mitmes = S.findIndex(s => s[2] === on) + 1;
  $('pealkiri').textContent = `Museums in ${NIMED[on]} had ${kylastusi(q[3])}`; $('alapealkiri').textContent = `In ${aasta} this was ${mitmes === 1 ? 'the highest figure' : `No. ${mitmes}`} among the ${S.length} counties. The Estonian average was ${k1(e[3] / 1000)}.`;
  sisuks(`<h2>Where did museums have the most visits? <small>Visits per resident in ${aasta}</small></h2>${tulbaread(S.map(([v, n, i]) => [v, n, k1(v / 1000), i]), 'm', on)}<h2>Museums in ${NIMED[on]} <small>In ${aasta}</small></h2>${faktid([['Museums', q[0] ?? '–'], ['Visits', q[2] == null ? '–' : nf(q[2] * 1000)], ['Items in collections', q[1] == null ? '–' : q[1] >= 1000 ? `${k1(q[1] / 1000)} million` : `${nf(q[1])} thousand`]])}<h2>Museums in all of Estonia <small>In ${aasta}</small></h2>${faktid([['Museums', nf(e[0])], ['Visits', `${k1(e[2] / 1000)} million`]])}<p class="mut">Visits per resident are our own calculation.</p><p class="mut">All visits are counted, including those by tourists and people from other counties.</p>`);
  L?.nimi(`A gallery wall where every county is a framed picture. ${aasta}, visits per resident: ${S.map(([v, n]) => `${n} ${k1(v / 1000)}`).join(', ')}.`); L?.uuesti();
}
/** Maakonna kujund oma raami jaoks: { tee, x, y (keskkoht), w, h }. */
const kujundid = () => MKD.k.map(K => { const tee = new Path2D(), X = [], Y = []; for (const q of K) { let x = 0, y = 0; for (let i = 0; i < q.length; i += 2) { x += q[i]; y -= q[i + 1]; X.push(x); Y.push(y); if (i) tee.lineTo(x, y); else tee.moveTo(x, y); } tee.closePath(); } const a = Math.min(...X), b = Math.max(...X), d = Math.min(...Y), e = Math.max(...Y); return { tee, x: (a + b) / 2, y: (d + e) / 2, w: b - a, h: e - d }; });
/* Joonis: muuseumisaal. Iga maakond on raamis oma seinapaneelil, maali pind kasvab külastuste arvuga. Laest paistab karniis, all on parkett, pink ja nööriga piirded */
const LAOS = {};
/** Osa, mis ei liigu: joonistame korra kõrvalisele lõuendile (w × h) ja kasutame seni, kuni `voti` või suurus muutub. */
function yhekorra(nimi, voti, w, h, f) {
  const D = Math.min(2, devicePixelRatio || 1, Math.max(1, 3200 / w)), k = [voti, Math.round(w), Math.round(h), D].join('|'); if (LAOS[nimi]?.k === k) return LAOS[nimi].C;
  const C = document.createElement('canvas'), oma = c; C.width = Math.max(1, Math.round(w * D)); C.height = Math.max(1, Math.round(h * D)); c = C.getContext('2d'); c.scale(D, D); f(); c = oma; LAOS[nimi] = { k, C }; return C;
}
const yleminek = (x0, y0, x1, y1, ...V) => { const g = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => g.addColorStop(i / (V.length - 1), v)); return g; };
/** Ruudustik: paneeli laius ja kõrgus ning põranda algus. */
function ruudustik() { const r = vaba(), m = MOB(), porand = m ? piir(0, 24, (r.h - 225) * .3) : r.h * .135, k0 = m ? r.w > 560 ? 15 : 12 : piir(13, 24, r.w / 84); return { r, m, k0, w: r.w / 5, h: (r.h - porand) / 3, yp: r.y + r.h - porand + (m ? 4 : 12), lb: m ? 18 : k0 * 2.5, v: m ? 2 : piir(7, 13, r.w / 170) }; }
/** Sein paneelidega, karniis ja põrand. */
function muuseumisaal({ r, m, w, h, yp, v, lb }) {
  c.fillStyle = yleminek(0, 0, 0, yp, '#2a1c49', '#43285e', '#4d2e63'); c.fillRect(0, 0, W, H); const veerge = Math.ceil(W / w) + 1;
  for (let i = -veerge; i <= veerge + 5; i++) for (let j = -1; j < 3; j++) {
    const x = r.x + i * w + v, y = r.y + j * h + v, pw = w - v * 2, ph = h - v * 2; if (x > W || x + pw < 0 || y + ph < 0) continue; const sees = i >= 0 && i < 5 && j >= 0, n = m ? 3 : 6;
    c.globalAlpha = sees ? 1 : .55; kast(x, y, pw, ph, n, '#2b1a49'); kast(x + (m ? .8 : 2), y + (m ? .8 : 2), pw - (m ? 1.6 : 4), ph - (m ? 1.6 : 4), n, '#8a6590'); kast(x + (m ? 1.6 : 4), y + (m ? 1.6 : 4), pw - (m ? 3.2 : 8), ph - (m ? 3.2 : 8), n * .7, yleminek(0, y, 0, y + ph, '#3a2356', '#56346a', '#4a2c62')); if (!m) { c.strokeStyle = 'rgba(226,186,120,.34)'; c.lineWidth = 1.4; c.beginPath(); c.roundRect(x + 11, y + 11, pw - 22, ph - 22, 3); c.stroke(); }
  }
  c.globalAlpha = 1;
  // Karniis lae all
  if (!m) { const k = r.y * .82; c.fillStyle = yleminek(0, 0, 0, k, '#54386f', '#8b6a8f', '#3a2453'); c.fillRect(0, 0, W, k); c.fillStyle = '#e0b972'; c.fillRect(0, k - 2, W, 2.5); c.fillStyle = 'rgba(42,24,66,.55)'; for (let x = 0; x < W; x += 22) c.fillRect(x, k * .5, 11, k * .3); }
  // Põrandaliist ja kalasabaparkett, mis kitseneb eemale
  const l = m ? 5 : 20, pk = H - yp; c.fillStyle = yleminek(0, yp - l, 0, yp, '#8a6590', '#5b3d74'); c.fillRect(0, yp - l, W, l); c.fillStyle = '#e0b972'; c.fillRect(0, yp - l, W, m ? .8 : 1.6); c.fillStyle = yleminek(0, yp, 0, yp + (m ? 90 : pk), '#5e3b52', '#8a5a55', '#6d4450'); c.fillRect(0, yp, W, pk);
  const kesk = r.x + r.w / 2, read = m ? 4 : 7, tee = m ? 90 : pk; c.save(); c.beginPath(); c.rect(0, yp, W, pk); c.clip(); for (let j = 0; j < read; j++) { const u0 = (j / read) ** 1.5, u1 = ((j + 1) / read) ** 1.5, y0 = yp + tee * u0, y1 = yp + tee * u1, n = m ? 34 : 64; for (let i = -n; i <= n; i++) { const L = u => kesk + i * (W / n) * (.62 + u * .7), D = u => kesk + (i + 1) * (W / n) * (.62 + u * .7), vihk = (W / n) * (j % 2 ? .5 : -.5); if (D(u1) < -60 || L(u1) > W + 60) continue; c.fillStyle = `rgba(${(i + j) % 2 ? '255,214,160' : '40,18,46'},${.05 + TERAD[((i + n) * 7 + j) % 560][0] * .1})`; c.beginPath(); c.moveTo(L(u0), y0); c.lineTo(D(u0), y0); c.lineTo(D(u1) + vihk, y1); c.lineTo(L(u1) + vihk, y1); c.fill(); } } c.restore();
  for (let i = 0; i < 5; i++) { c.save(); c.translate(r.x + w * (i + .5), yp + (m ? 8 : pk * .36)); c.scale(1, m ? .2 : .26); hele(0, 0, w * .52, '#ffd9a0', .3); c.restore(); } c.fillStyle = yleminek(0, yp, 0, yp + (m ? 8 : 26), 'rgba(24,10,38,.5)', 'rgba(24,10,38,0)'); c.fillRect(0, yp, W, m ? 8 : 26);
  if (m) return;
  // Pink ja nööriga piirded
  const s = pk / 110, py = yp + pk * .8, pw = piir(190, 330, r.w * .19); c.fillStyle = 'rgba(22,10,36,.4)'; c.beginPath(); c.ellipse(kesk, py + 3 * s, pw * .58, 9 * s, 0, 0, 7); c.fill(); for (const q of [-1, 1]) { kast(kesk + q * pw * .4 - 5 * s, py - 26 * s, 10 * s, 28 * s, 2, '#2e1a3c'); } kast(kesk - pw / 2, py - 46 * s, pw, 23 * s, 8 * s, yleminek(0, py - 46 * s, 0, py - 23 * s, '#d9805a', '#a9483f', '#77303c')); c.strokeStyle = 'rgba(60,18,40,.4)'; c.lineWidth = 1.5; c.beginPath(); for (const q of [-.25, 0, .25]) { c.moveTo(kesk + pw * q, py - 45 * s); c.lineTo(kesk + pw * q, py - 24 * s); } c.stroke();
  const post = x => { c.fillStyle = 'rgba(22,10,36,.4)'; c.beginPath(); c.ellipse(x, py - 9 * s, 15 * s, 5 * s, 0, 0, 7); c.fill(); kast(x - 2.6 * s, py - 62 * s, 5.2 * s, 52 * s, 2, yleminek(x - 3 * s, 0, x + 3 * s, 0, '#8f6430', '#f5d58c', '#9a6c34')); c.fillStyle = '#c9974c'; c.beginPath(); c.ellipse(x, py - 11 * s, 12 * s, 4 * s, 0, 0, 7); c.fill(); c.fillStyle = '#f5d58c'; c.beginPath(); c.arc(x, py - 65 * s, 5.4 * s, 0, 7); c.fill(); };
  if (r.w > 760) for (const q of [-1, 1]) { const X = [.24, .36, .48].map(u => kesk + q * r.w * u); c.strokeStyle = '#a63b45'; c.lineWidth = 5.5 * s; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(X[i], py - 56 * s); c.quadraticCurveTo((X[i] + X[i + 1]) / 2, py - 18 * s, X[i + 1], py - 56 * s); c.stroke(); } c.lineCap = 'butt'; X.forEach(post); }
}
function joonista() {
  const Z = ruudustik(), { r, m, w, h, k0, yp, lb, v: serv } = Z; c.drawImage(yhekorra('saal', [r.x, r.y, w, h, yp].map(Math.round).join(), W, H, () => muuseumisaal(Z)), 0, 0, W, H); if (!PILDID.length) return;
  const T = D[aasta - A0]; let liigub = false; KOHAD = [];
  SEIN.forEach((i, z) => {
    const siht = (T[i + 1][3] ?? 0) / SUURIM, v = lahene(nait, i, siht, .1), px = r.x + w * (z % 5), py = r.y + h * (z / 5 | 0), x = px + w / 2, lampi = m ? 5 : 20, y = py + serv + lampi + (h - serv * 2 - lampi - lb) / 2 + (m ? 0 : 3), u = piir(.24, 1, Math.sqrt(v)), fw = (w - serv * 2 - (m ? 6 : piir(8, 34, w * .14))) * u, fh = (h - serv * 2 - lampi - lb - (m ? 4 : 18)) * u, see = i === on, f = Math.max(m ? 2.2 : 6, fw * .062), q = PILDID[i], x0 = x - fw / 2, y0 = y - fh / 2; if (Math.abs(v - siht) > .002) liigub = true; KOHAD.push([px, py, px + w, py + h, i]);
    // Lamp pildi kohal valgustab seina
    c.save(); c.beginPath(); c.roundRect(px + serv + (m ? 2 : 4), py + serv + (m ? 2 : 4), w - serv * 2 - (m ? 4 : 8), h - serv * 2 - (m ? 4 : 8), m ? 2 : 4); c.clip(); const lr = Math.max(fw * .95, fh * 1.25, h * .46), l = c.createRadialGradient(x, y0 - (m ? 3 : 12), 0, x, y0 + fh * .25, lr); l.addColorStop(0, `rgba(255,222,165,${see ? .85 : .5})`); l.addColorStop(.5, `rgba(255,205,150,${see ? .38 : .17})`); l.addColorStop(1, 'rgba(255,205,150,0)'); c.fillStyle = l; c.fillRect(px, py, w, h); c.restore();
    c.save(); c.shadowColor = 'rgba(14,5,26,.75)'; c.shadowBlur = m ? 5 : 22; c.shadowOffsetY = m ? 2 : 11; c.fillStyle = see ? yleminek(x0, y0, x0 + fw, y0 + fh, '#ffc48d', '#e0621c', '#ffa469') : yleminek(x0, y0, x0 + fw, y0 + fh, '#fbe6a6', '#b57c2c', '#f0cf80', '#9a6521'); c.beginPath(); c.roundRect(x0, y0, fw, fh, m ? .8 : 2.5); c.fill(); c.restore();
    c.strokeStyle = see ? 'rgba(120,40,10,.5)' : 'rgba(92,54,12,.5)'; c.lineWidth = Math.max(.5, f * .1); c.strokeRect(x0 + f * .42, y0 + f * .42, fw - f * .84, fh - f * .84); c.strokeStyle = 'rgba(255,248,220,.6)'; c.strokeRect(x0 + f * .28, y0 + f * .28, fw - f * .56, fh - f * .56); if (!m) { c.strokeStyle = 'rgba(70,35,10,.28)'; c.beginPath(); for (const [a, b, d, e] of [[x0, y0, 1, 1], [x0 + fw, y0, -1, 1], [x0, y0 + fh, 1, -1], [x0 + fw, y0 + fh, -1, -1]]) { c.moveTo(a, b); c.lineTo(a + d * f, b + e * f); } c.stroke(); }
    c.fillStyle = '#1b1030'; c.fillRect(x0 + f * .84, y0 + f * .84, fw - f * 1.68, fh - f * 1.68); c.fillStyle = yleminek(0, y0, 0, y0 + fh, '#fff3d6', '#eed9b0', '#d8bf92'); c.fillRect(x0 + f, y0 + f, fw - f * 2, fh - f * 2); c.fillStyle = yleminek(0, y0 + f, 0, y0 + f * 1.7, 'rgba(60,30,20,.34)', 'rgba(60,30,20,0)'); c.fillRect(x0 + f, y0 + f, fw - f * 2, f * .7);
    const s = Math.min((fw - f * 3.4) / q.w, (fh - f * 3.4) / q.h); c.save(); c.translate(x, y + f * .1); c.scale(s, s); c.translate(-q.x, -q.y); c.fillStyle = see ? '#e0621c' : '#3d4a94'; c.fill(q.tee); c.strokeStyle = see ? '#a8410c' : '#28336f'; c.lineWidth = (m ? .5 : 1.2) / s; c.lineJoin = 'round'; c.stroke(q.tee); c.restore();
    if (!m) { const a = piir(20, 46, fw * .36); c.strokeStyle = '#c9974c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y0 + 1); c.lineTo(x, y0 - 9); c.stroke(); kast(x - a / 2, y0 - 14, a, 7, 3.5, yleminek(0, y0 - 14, 0, y0 - 7, '#f9e0a0', '#b98a42')); kast(x - a * .42, y0 - 7.4, a * .84, 2, 1, '#fff8e2'); }
    let n = m ? NIMED[i].replace(/ County$/, '') : NIMED[i], k = k0; const mahub = m ? w - 2 : w - serv * 2 - piir(12, 28, w * .12); if (laius(n, k) > mahub) k -= m ? 1 : 2; if (laius(n, k) > mahub) n = n.replace(/maa$/, ''); const ty = py + h - serv - lb * (m ? .58 : .52); if (!m) { const a = Math.min(laius(n, k) + k * 1.3, w - serv * 2 - 3), b = k * 1.62; kast(x - a / 2, ty - b / 2, a, b, 4, see ? yleminek(0, ty - b / 2, 0, ty + b / 2, '#ffb784', '#e8742f') : yleminek(0, ty - b / 2, 0, ty + b / 2, '#f6dfa4', '#cfa25a')); }
    silt(n, x, ty + k * .35, m ? { k, v: see ? '#ffc08f' : '#f6efff', s: '#2b1a49', l: 2.4 } : { k, v: '#2b1535', l: 0 });
  });
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('muuseumid'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  D = a.read; A0 = a.algus; const A1 = aasta = A0 + D.length - 1, mis = (x, y) => KOHAD.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3])?.[4], sea = i => { valitud = valitud === i ? null : i; naita(); }; SUURIM = Math.max(...D.flatMap(T => T.slice(1).map(q => q[3] ?? 0))); PILDID = kujundid();
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = mis(x, y); if (i !== undefined) sea(i); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) !== undefined));
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2005, 2015, A1].map(v => [v, `${v}`]), mangi: 2.5, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-m]'); if (b) sea(+b.dataset.m); };
})();
