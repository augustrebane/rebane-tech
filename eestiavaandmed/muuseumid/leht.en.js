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
function joonista() {
  const m = MOB(), r = vaba(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d2358'); g.addColorStop(1, '#3a2e63'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(223,230,245,.05)'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x < W; x += m ? 22 : 44) { c.moveTo(x, 0); c.lineTo(x, H); } c.stroke(); if (!PILDID.length) return;
  const T = D[aasta - A0], w = r.w / 5, h = r.h / 3, k0 = m ? 12 : W > 1500 ? 19 : 15, lb = m ? 14 : k0 * 1.75, varv = (...V) => { const [x0, y0, x1, y1, ...S] = V, q = c.createLinearGradient(x0, y0, x1, y1); S.forEach((v, i) => q.addColorStop(i / (S.length - 1), v)); return q; }; let liigub = false; KOHAD = [];
  SEIN.forEach((i, z) => {
    const siht = (T[i + 1][3] ?? 0) / SUURIM, v = lahene(nait, i, siht, .1), x = r.x + w * (z % 5 + .5), y = r.y + h * ((z / 5 | 0) + .5) - lb * .5, u = piir(.24, 1, Math.sqrt(v)), fw = (w - (m ? 5 : 20)) * u, fh = (h - lb - (m ? 5 : 18)) * u, see = i === on, f = Math.max(m ? 2.2 : 5, fw * .055), q = PILDID[i]; if (Math.abs(v - siht) > .002) liigub = true; KOHAD.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, i]);
    // Lamp pildi kohal, raam ja pilt
    const l = c.createRadialGradient(x, y - fh * .5, 0, x, y - fh * .3, Math.min(w * .6, h * .62, Math.max(fw, fh) * .95)); l.addColorStop(0, `rgba(255,214,150,${see ? .5 : .2})`); l.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = l; c.fillRect(x - w * .6, y - h * .6, w * 1.2, h * 1.2);
    c.save(); c.shadowColor = 'rgba(5,6,25,.6)'; c.shadowBlur = m ? 5 : 18; c.shadowOffsetY = m ? 2 : 8; c.fillStyle = see ? '#ff9a5c' : varv(x - fw / 2, y - fh / 2, x + fw / 2, y + fh / 2, '#f7dd94', '#b9812f', '#efcf7d'); c.fillRect(x - fw / 2, y - fh / 2, fw, fh); c.restore();
    c.fillStyle = '#10153c'; c.fillRect(x - fw / 2 + f * .8, y - fh / 2 + f * .8, fw - f * 1.6, fh - f * 1.6); c.fillStyle = varv(0, y - fh / 2, 0, y + fh / 2, '#f3e6cb', '#d9c39a'); c.fillRect(x - fw / 2 + f, y - fh / 2 + f, fw - f * 2, fh - f * 2);
    const s = Math.min((fw - f * 3.2) / q.w, (fh - f * 3.2) / q.h); c.save(); c.translate(x, y); c.scale(s, s); c.translate(-q.x, -q.y); c.fillStyle = see ? '#e0621c' : '#3d4a94'; c.fill(q.tee); c.restore();
    let n = m ? NIMED[i].replace(/ County$/, '') : NIMED[i], k = k0; if (laius(n, k) > w - 3) k -= m ? 1 : 2; if (laius(n, k) > w - 3) n = n.replace(/maa$/, ''); silt(n, x, y + fh / 2 + (m ? 12 : k0 * 1.35), { k, v: see ? '#ffb27a' : '#f3f6ff', l: 0 });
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
