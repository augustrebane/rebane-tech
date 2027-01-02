// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vähi sõeluuringud: kelle kord oli ja kui paljud käisid. Fail soeluuring.json (terviseportaal ja Tervise Arengu Instituut; tooriistad/avaandmed/tervishoid.py)
let U, AASTA, MIN, MAX, synd = 1966, sugu = 'n', uuring = 'rind', L;
const NIMI = { rind: ['Breast cancer', 'breast cancer screening', '#ff8fb8'], kael: ['Cervical cancer', 'cervical cancer screening', '#c9a4ff'], sool: ['Bowel cancer', 'bowel cancer screening', '#ffcf6b'] }, NR = Object.keys(NIMI), pr = v => `${komaga(v)}%`;
const sobib = k => sugu === 'n' || k === 'sool', kord = k => sobib(k) && U[k].S.includes(synd), voti = k => k === 'sool' ? sugu : 'k', riik = k => U[k].O[voti(k)].find(r => r[0] === 'Eesti')[1];
function naita() {
  const nyyd = new Date().getFullYear() === AASTA, A = NR.filter(kord), n = A.length, kes = sugu === 'n' ? 'Women' : 'Men'; if (!sobib(uuring)) uuring = 'sool'; const q = U[uuring];
  $('pealkiri').textContent = `${kes} born in ${synd} ${n ? `${nyyd ? 'are invited' : 'were invited'} ${['', 'for one screening test', 'for two screening tests', 'for three screening tests'][n]}` : nyyd ? 'are not on this year’s list' : 'were not on the list'}`;
  $('alapealkiri').textContent = `This is the ${AASTA} list.${n ? '' : ' Your turn may come in another year.'}${nyyd ? '' : ` We do not have the ${AASTA + 1} list yet.`}`;
  $('info').innerHTML = `<div class="kiibid" role="group" aria-label="Sex">${[['n', 'Woman'], ['m', 'Man']].map(([k, t]) => `<button type="button" data-s="${k}" aria-pressed="${k === sugu}">${t}</button>`).join('')}</div>${n ? faktid(A.map(k => [NIMI[k][0], nyyd ? 'your turn' : 'it was your turn'])) : ''}<h2>How many went for screening in ${q.H}?</h2>${sugu === 'n' ? `<div class="kiibid" role="group" aria-label="Test">${NR.map(k => `<button type="button" data-u="${k}" aria-pressed="${k === uuring}">${NIMI[k][0]}</button>`).join('')}</div>` : ''}<p>${pr(riik(uuring))} of the ${sugu === 'n' ? 'women' : 'men'} whose turn it was went for ${NIMI[uuring][1]}.</p><div id="graafik"></div><h2>Share who went for screening, by county</h2><ul class="maakonnad jaamad tervisread seisab">${q.O[voti(uuring)].filter(r => / maakond$/.test(r[0])).sort((a, b) => b[1] - a[1]).map(([m, v]) => `<li><span>${MAAKOND[m.replace(' maakond', '')]}</span><i style="--p:${v}%"></i><b>${pr(v)}</b></li>`).join('')}</ul>`;
  aastagraaf($('graafik'), { algus: q.R[0], V: q.R[1], nimi: `Share who went for ${NIMI[uuring][1]}, by year`, loe: v => uuring === 'sool' ? `${pr(v)} of women and men together` : pr(v) });
  L?.nimi(`Birth years on the ${AASTA} list. ${NR.map(k => `${NIMI[k][0]}: ${U[k].S.join(', ')}`).join('. ')}`); L?.uuesti();
}
/* Joonis: õhtune aed, kus iga uuring on üks tulede rida. Iga latern on sünniaasta, mis oli nimekirjas, ja valitud aasta laternad helendavad */
const LAOS = {};
/** Osa, mis ei liigu: joonistame korra kõrvalisele lõuendile (w × h) ja kasutame seni, kuni `voti` või suurus muutub. */
function yhekorra(nimi, voti, w, h, f) {
  const D = Math.min(2, devicePixelRatio || 1, Math.max(1, 3200 / w)), k = [voti, Math.round(w), Math.round(h), D].join('|'); if (LAOS[nimi]?.k === k) return LAOS[nimi].C;
  const C = document.createElement('canvas'), oma = c; C.width = Math.max(1, Math.round(w * D)); C.height = Math.max(1, Math.round(h * D)); c = C.getContext('2d'); c.scale(D, D); f(); c = oma; LAOS[nimi] = { k, C }; return C;
}
const yleminek = (x0, y0, x1, y1, ...V) => { const g = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => g.addColorStop(i / (V.length - 1), v)); return g; };
/** Puu õitega: võra on paljudest laikudest, valgus tuleb paremalt madalalt. */
function oitepuu(x, y, h, V, s) {
  const u = () => (s = s * 16807 % 2147483647) / 2147483647; c.strokeStyle = V[0]; c.lineCap = 'round'; for (const [a, b, l] of [[0, .62, .07], [-.24, .74, .035], [.22, .78, .035], [.08, .86, .03]]) { c.lineWidth = h * l; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + a * h * .2, y - h * .36, x + a * h, y - h * b); c.stroke(); } c.lineCap = 'butt';
  for (const [k, v] of [[0, V[1]], [1, V[2]], [2, V[3]]]) { c.fillStyle = v; for (let i = 0; i < 46; i++) { const n = u() * 6.3, d = Math.sqrt(u()), r = h * (.05 + u() * .075) * (1 - k * .22); c.beginPath(); c.arc(x + Math.cos(n) * d * h * .4 + k * h * .035, y - h * .7 + Math.sin(n) * d * h * .27 - k * h * .03, r, 0, 7); c.fill(); } }
}
/** Aed: taevas, künkad, puud ja lilled. `yp` on muru algus, `s` on mõõt. */
function aed(m, r, yp, s, posid) {
  c.fillStyle = yleminek(0, 0, 0, yp, '#12153f', '#2b2660', '#5a3577', '#96507f', '#d98582'); c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (const [x, y, q] of TAHED) { c.globalAlpha = (.15 + q * .3) * (1 - y); c.beginPath(); c.arc(x * W, y * yp * .62, q * (m ? .7 : 1), 0, 7); c.fill(); } c.globalAlpha = 1;
  const px = r.x + r.w * .8; c.globalCompositeOperation = 'screen'; hele(px, yp - s * 10, Math.max(r.w * .42, s * 200), '#e88f6c', .6); c.globalCompositeOperation = 'source-over';
  const riba = (f, ...v) => { let y0 = H; c.beginPath(); c.moveTo(-4, H); for (let x = -4; x <= W + 8; x += 6) { const y = f(x); y0 = Math.min(y0, y); c.lineTo(x, y); } c.lineTo(W + 8, H); c.closePath(); c.fillStyle = yleminek(0, y0, 0, Math.min(H, y0 + s * 150), ...v); c.fill(); };
  riba(x => yp - s * 62 - Math.sin(x / (s * 260) + 1) * s * 22 - Math.sin(x / (s * 90)) * s * 5, '#8a5088', '#a2607f'); riba(x => yp - s * 26 - Math.sin(x / (s * 190) + 3.4) * s * 18, '#63407f', '#7a4b82');
  // Metsaviir künka taga
  c.fillStyle = '#4a3474'; for (let x = -10, i = 0; x < W + 20; x += s * 11, i++) { const [a, b] = TERAD[i % 560], h = s * (16 + b * 24) * (.7 + .3 * Math.sin(x / (s * 70))), y = yp - s * 4; c.beginPath(); if (a > .55) { c.moveTo(x, y - h * 1.25); c.lineTo(x + h * .3, y); c.lineTo(x - h * .3, y); } else c.ellipse(x, y - h * .5, h * .4, h * .55, 0, 0, 7); c.fill(); }
  const V1 = ['#33234f', '#6b3a72', '#94507f', '#c57a90'], V2 = ['#33234f', '#57346f', '#7b4680', '#a9648a']; if (m) { oitepuu(W * .9, yp + s * 10, s * 130, V2, 9); oitepuu(W * .05, yp + s * 12, s * 120, V1, 21); } else { oitepuu(r.x + r.w * .985, yp + s * 22, s * 290, V2, 9); oitepuu(r.x + r.w * .66, yp + s * 6, s * 150, V2, 5); oitepuu(r.x + r.w * .045, yp + s * 20, s * 230, V1, 21); }
  // Muru, tee ja lilled
  riba(x => yp - Math.sin(x / (s * 330) + .6) * s * 6, '#3f3a78', '#2a2a62', '#181b4a'); c.fillStyle = yleminek(0, yp, 0, yp + s * 130, 'rgba(232,168,150,.34)', 'rgba(232,168,150,.05)'); c.beginPath(); c.moveTo(px - s * 12, yp + s * 2); c.bezierCurveTo(px - s * 60, yp + s * 36, px - s * 10, yp + s * 60, px - s * 150, yp + s * 150); c.lineTo(px + s * 60, yp + s * 150); c.bezierCurveTo(px + s * 70, yp + s * 60, px + s * 20, yp + s * 36, px + s * 12, yp + s * 2); c.fill();
  const LILL = ['#ff9cc0', '#c9a4ff', '#ffd27a', '#ffd9e6']; for (let i = 0; i < 260; i++) { const [a, b, d] = TERAD[(i * 2 + 9) % 560], y = yp + s * (7 + b * b * 128), q = s * (1.5 + b * 3.4), x = a * W; if (y > H) continue; c.globalAlpha = .45 + .5 * b; c.strokeStyle = '#4c4a8c'; c.lineWidth = Math.max(.6, q * .3); c.beginPath(); c.moveTo(x, y + q * 3.2); c.quadraticCurveTo(x + q * .5, y + q * 1.5, x, y); c.stroke(); c.fillStyle = LILL[(d * 4) | 0]; c.beginPath(); for (let j = 0; j < 5; j++) { const n = j * 1.257 + d * 6; c.moveTo(x, y); c.arc(x + Math.cos(n) * q * .62, y + Math.sin(n) * q * .5, q * .52, 0, 7); } c.fill(); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(x, y, q * .34, 0, 7); c.fill(); } c.globalAlpha = 1;
  // Postid, mille vahel tuled ripuvad
  for (const [x, ya] of posid) { const l = m ? 3 : 9; c.fillStyle = yleminek(x - l / 2, 0, x + l / 2, 0, '#2a1d45', '#5a4070', '#8d6384'); c.beginPath(); c.roundRect(x - l / 2, ya, l, yp + s * (m ? 10 : 24) - ya, l * .4); c.fill(); c.fillStyle = '#a87a92'; c.beginPath(); c.arc(x, ya, l * .8, 0, 7); c.fill(); }
}
const jaotus = () => { const r = vaba(), va = MOB() ? 16 : 52; return { r, x0: r.x + va, w: r.w - va * 2 }; };
/** Latern mõõdus 1: soe keskelt, ribid ja kübarad. */
function latern(v, heledaks) {
  c.fillStyle = '#3a2850'; c.beginPath(); c.roundRect(-.34, -1.1, .68, .2, .07); c.roundRect(-.3, .9, .6, .17, .07); c.fill(); const g = c.createRadialGradient(.1, .1, 0, 0, 0, 1.15); g.addColorStop(0, heledaks ? '#ffffff' : '#fff6e6'); g.addColorStop(heledaks ? .55 : .3, heledaks ? '#fffaf0' : segu(v, '#ffffff', .45)); g.addColorStop(1, heledaks ? segu(v, '#ffffff', .35) : segu(v, '#3a2060', .16)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 1, .96, 0, 0, 7); c.fill();
  c.strokeStyle = heledaks ? 'rgba(120,60,110,.13)' : 'rgba(70,25,80,.24)'; c.lineWidth = .05; for (const a of [.34, .72]) { c.beginPath(); c.ellipse(0, 0, a, .96, 0, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(0, -.96); c.lineTo(0, .96); c.stroke();
}
function joonista(t) {
  const { r, x0, w } = jaotus(), mob = MOB(), all = mob ? piir(20, 44, r.h * .15) : H * .15, yp = mob ? r.y + r.h - all + 18 : H - all, s = mob ? .42 : piir(.9, 1.5, H / 890), yl = r.y + (mob ? 27 : 62), rh = (r.h - (mob ? 27 : 62) - all + (mob ? 8 : 0)) / 3, lohk = rh * (mob ? .12 : .17), koer = (i, x) => { const u = (x - x0) / w; return yl + rh * (i + .3) + lohk * 4 * u * (1 - u); }, tipp = yl + rh * .3 - (mob ? 5 : 16), posid = [[x0 - (mob ? 9 : 26), tipp], [x0 + w + (mob ? 9 : 26), tipp]];
  c.drawImage(yhekorra('aed', [mob, r.x, yp, tipp].map(v => Math.round(v)).join(), W, H, () => aed(mob, r, yp, s, posid)), 0, 0, W, H); if (!U) return;
  const xx = a => x0 + w * (a - MIN) / (MAX - MIN), X0 = xx(synd), kiir = mob ? 15 : 46, yk = yp + s * 30, e = rahulik.matches ? .5 : .5 + .5 * Math.sin(t / 900);
  // Valgusvihk valitud sünniaasta kohal
  for (const k of [1, .72, .46]) { c.beginPath(); c.moveTo(X0 - kiir * .22 * k, yl - 2); c.lineTo(X0 + kiir * .22 * k, yl - 2); c.lineTo(X0 + kiir * k, yk); c.lineTo(X0 - kiir * k, yk); c.closePath(); c.fillStyle = yleminek(0, yl, 0, yk, 'rgba(255,240,220,.13)', 'rgba(255,240,220,.07)', 'rgba(255,240,220,.03)'); c.fill(); } c.fillStyle = yleminek(0, yl, 0, yk, 'rgba(255,255,255,.85)', 'rgba(255,255,255,.5)', 'rgba(255,255,255,0)'); c.fillRect(X0 - (mob ? .7 : 1.2), yl - 2, mob ? 1.4 : 2.4, yk - yl); c.fillStyle = 'rgba(255,236,205,.16)'; c.beginPath(); c.ellipse(X0, yk - s * 4, kiir * 1.5, kiir * .3, 0, 0, 7); c.fill();
  const samm = w / (MAX - MIN), q0 = mob ? piir(4.6, 12, Math.min(samm * .78, rh * .1)) : piir(7, 24, Math.min(samm * .82, rh * .1)), q1 = q0 * (mob ? 1.95 : 1.75), ripp = mob ? 3 : rh * .055;
  NR.forEach((k, i) => {
    const S = U[k].S, ei = !sobib(k), v = NIMI[k][2], nahtav = ei ? .34 : 1, C = [0, 1].map(h => yhekorra('latern' + k + h, q1.toFixed(1), q1 * 2.4, q1 * 2.4, () => { c.translate(q1 * 1.2, q1 * 1.2); c.scale(q1, q1); latern(v, h); }));
    c.globalAlpha = ei ? .5 : 1; c.strokeStyle = 'rgba(38,22,58,.9)'; c.lineWidth = mob ? 1.6 : 3; c.beginPath(); c.moveTo(posid[0][0], koer(i, posid[0][0])); for (let x = x0; x <= x0 + w; x += 8) c.lineTo(x, koer(i, x)); c.lineTo(posid[1][0], koer(i, posid[1][0])); c.stroke(); c.strokeStyle = 'rgba(255,222,214,.62)'; c.lineWidth = mob ? .7 : 1.3; c.stroke();
    for (const a of [...S].sort((a, b) => (a === synd) - (b === synd))) {
      const x = xx(a), on = a === synd && !ei, q = on ? q1 : q0, y = koer(i, x), n = rahulik.matches ? 0 : Math.sin(t / 1500 + a * .8 + i) * (on ? .03 : .06), dy = ripp + q * 1.1; c.globalAlpha = 1; if (!ei) hele(x, y + dy, q * (on ? 3.5 + e * .3 : 2.5), v, on ? .7 : .34);
      c.save(); c.globalAlpha = nahtav; c.translate(x, y); c.rotate(n); c.strokeStyle = '#2b1c42'; c.lineWidth = mob ? .8 : 1.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, dy - q); c.stroke(); c.drawImage(C[on ? 1 : 0], -q * 1.2, dy - q * 1.2, q * 2.4, q * 2.4);
      if (on) { c.strokeStyle = '#7a2a5c'; c.lineWidth = q * .22; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-q * .4, dy + q * .02); c.lineTo(-q * .1, dy + q * .32); c.lineTo(q * .42, dy - q * .3); c.stroke(); c.lineCap = 'butt'; } c.restore();
    }
    c.globalAlpha = ei ? .55 : 1; silt(NIMI[k][0] + (ei ? ' (women)' : ''), x0 - 4, koer(i, x0) - (mob ? 5 : 14), { k: mob ? 14 : piir(22, 30, H * .025), p: 800, j: 'left', s: 'rgba(24,14,52,.75)', l: mob ? 3 : 5 });
    if (!mob) for (const a of [S[0], S.at(-1)]) if (Math.abs(a - synd) > 2) silt(a, xx(a), koer(i, xx(a)) + ripp + q0 * 2.3 + 20, { k: piir(15, 19, H * .017), p: 700, v: '#f3e4f6', s: 'rgba(24,14,52,.7)', l: 4 }); c.globalAlpha = 1;
  }); silt(synd, piir(r.x + 34, r.x + r.w - 34, X0), r.y + (mob ? 18 : 44), { k: mob ? 22 : piir(42, 56, H * .047), p: 800, s: 'rgba(24,14,52,.8)', l: mob ? 4 : 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('soeluuring'); } catch (e) { return viga($('info'), e); }
  U = Object.fromEntries(a.read.map(([k, aasta, S, O, h, R]) => [k, { aasta, S, O, H: h, R }])); AASTA = a.read[0][1]; const K = a.read.flatMap(r => r[2]); MIN = Math.min(...K) - 2; MAX = Math.max(...K) + 2;
  const riba = ajariba({ min: MIN, max: MAX, v: synd, nimi: 'Year of birth', tekst: v => `${v}`, margid: [1950, 1960, 1970, 1980, 1990].filter(v => v >= MIN && v <= MAX).map(v => [v, `${v}`]), muutus: v => { synd = v; naita(); } });
  L = lava(joonista, { klops: x => { const { x0, w } = jaotus(); riba.sea(piir(MIN, MAX, Math.round(MIN + (x - x0) / w * (MAX - MIN)))); } }); L.osutab(true); naita();
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { s, u } = b.dataset; if (s) sugu = s; else uuring = u; naita(); $('info').querySelector(s ? `[data-s="${s}"]` : `[data-u="${u}"]`).focus({ preventScroll: true }); };
})();
