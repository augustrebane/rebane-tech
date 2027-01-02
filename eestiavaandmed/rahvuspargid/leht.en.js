// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahvuspargid kõrvuti: kuus parki ühes mõõtkavas. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py): piirid Keskkonnaportaalist, kohad RMK andmetest
let P, mis = 'a', on, L, KOHAD = []; const seis = {}, MERI = ['Lahemaa', 'Matsalu', 'Vilsandi'], ruutkm = v => `${nf(v)}\u00a0km²`;
// Tunnus → [nupp, arv pildil, 1: väiksem arv enne, pealkiri]
const NAIT = { a: ['Area', q => ruutkm(q.a), -1, q => `${q.n} covers ${ruutkm(q.a)}`], r: ['Trails', q => `${q.r} ${jagu(q.r, 'trail', 'trails')}`, -1, q => `${q.n} has ${q.r} RMK ${jagu(q.r, 'trail', 'trails')}`], l: ['Campfires', q => `${q.l} ${jagu(q.l, 'site', 'sites')}`, -1, q => `${q.n} has ${q.l} campfire ${jagu(q.l, 'site', 'sites')}`], y: ['Age', q => `since ${q.y}`, 1, q => `${q.n} has been a national park since ${q.y}`] };
const jark = () => [...P.keys()].sort((a, b) => (P[a][mis] - P[b][mis]) * NAIT[mis][2]);
function naita() {
  const q = P[on]; $('pealkiri').textContent = NAIT[mis][3](q); $('alapealkiri').textContent = 'Estonia has six national parks. Here they are side by side at the same scale.';
  sisuks(`${valik('m', Object.entries(NAIT).map(([k, v]) => [k, v[0]]), mis, 'What to compare?')}<h2>${q.n} National Park</h2>${faktid([[MERI.includes(q.n) ? 'Area including sea' : 'Area', ruutkm(q.a)], ['National park since', q.y], ['RMK (State Forest) trails', q.r], ['Total length of trails', rajakm(q.km)], ['Campfire sites and campsites', q.l], ['Forest huts and houses', q.m], ['Lookout towers', q.t]])}<h2>All six parks <small>${NAIT[mis][0]}</small></h2>${mis === 'y' ? `<div class="kiibid">${jark().map(j => `<button type="button" data-i="${j}" aria-pressed="${j === on}">${P[j].n}, ${P[j].y}</button>`).join('')}</div>` : tulbaread(jark().map(j => [P[j][mis], P[j].n, NAIT[mis][1](P[j]), j]), 'i', on)}`);
  L?.nimi(`The shapes of six national parks at the same scale. ${jark().map(j => `${P[j].n}: ${NAIT[mis][1](P[j])}`).join('; ')}.`); L?.uuesti();
}
/* Joonis: kuus metsatükki hõljuvad öise metsa kohal. Kuju ja suurus on päris, puud kujundi peal on ainult pildi jaoks ja kõigil parkidel ühesugused */
const LAOS = {};
/** Osa, mis ei liigu: joonistame korra kõrvalisele lõuendile (w × h) ja kasutame seni, kuni `voti` või suurus muutub. */
function yhekorra(nimi, voti, w, h, f) {
  const D = Math.min(2, devicePixelRatio || 1, Math.max(1, 3200 / w)), k = [voti, Math.round(w), Math.round(h), D].join('|'); if (LAOS[nimi]?.k === k) return LAOS[nimi].C;
  const C = document.createElement('canvas'), oma = c; C.width = Math.max(1, Math.round(w * D)); C.height = Math.max(1, Math.round(h * D)); c = C.getContext('2d'); c.scale(D, D); f(); c = oma; LAOS[nimi] = { k, C }; return C;
}
const yleminek = (x0, y0, x1, y1, ...V) => { const g = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => g.addColorStop(i / (V.length - 1), v)); return g; };
/** Öine mets kihtidena, kaugem on heledam ja udu on vahel. Kõrgus on h, alumine serv on ees. */
function oomets(h, s) {
  const udu = (y, k, a) => { c.fillStyle = yleminek(0, y - k, 0, y + k, 'rgba(168,186,240,0)', `rgba(168,186,240,${a})`, 'rgba(168,186,240,0)'); c.fillRect(0, y - k, W, k * 2); };
  const kyngas = (y, q, l, e, ...v) => { c.fillStyle = yleminek(0, y - q, 0, h, ...v); c.beginPath(); c.moveTo(-4, h); for (let x = -4; x <= W + 8; x += 8) c.lineTo(x, y - Math.sin(x / (s * l) + e) * q - Math.sin(x / (s * l * .36) + e * 2) * q * .3); c.lineTo(W + 8, h); c.fill(); };
  const read = (y, q, l, e, hk, v, a, tihe) => { const j = seeme(a); for (let x = -10; x < W + 20; x += s * hk * tihe * (.55 + j() * .9)) kuusk(x, y - Math.sin(x / (s * l) + e) * q - Math.sin(x / (s * l * .36) + e * 2) * q * .3 + s * hk * .13, s * hk * (.6 + j() * .55), v); };
  kyngas(h * .17, h * .04, 420, 2.2, '#5f5590', '#4b4f92', '#4b4f92'); kyngas(h * .23, h * .04, 300, 1, '#45508f', '#3a4684'); udu(h * .28, h * .09, .3); read(h * .33, h * .035, 240, 3, 26, '#36477f', 11, .3); kyngas(h * .33, h * .035, 240, 3, '#36477f', '#2c4176', '#2c4176'); udu(h * .44, h * .09, .26);
  read(h * .54, h * .04, 330, 5, 46, '#284069', 23, .32); kyngas(h * .54, h * .04, 330, 5, '#284069', '#21375d'); udu(h * .68, h * .1, .22); read(h * .78, h * .035, 280, .5, 74, '#1b3153', 31, .33); kyngas(h * .78, h * .035, 280, .5, '#1b3153', '#122344', '#0d1936'); udu(h * .95, h * .09, .12);
}
/** Metsatükk: paks serv all, kuusikuga pind peal. `v` on valitud, `aar` on vaba serv kujundi ümber. */
function metsatykk(q, s, v, aar, paks, nr) {
  const w = (q.b[2] - q.b[0]) * s, h = (q.b[3] - q.b[1]) * s, tee = new Path2D(); for (const K of q.K) { K.forEach(([a, b], j) => j ? tee.lineTo((a - q.b[0]) * s, (b - q.b[1]) * s) : tee.moveTo((a - q.b[0]) * s, (b - q.b[1]) * s)); tee.closePath(); }
  c.translate(aar, aar); c.save(); c.translate(0, paks); c.shadowColor = v ? 'rgba(255,154,92,.75)' : 'rgba(5,9,30,.8)'; c.shadowBlur = aar * (v ? 1.1 : .8); c.shadowOffsetY = v ? 0 : aar * .5; c.fillStyle = v ? '#8f3f1c' : '#1a2c57'; c.fill(tee, 'evenodd'); c.restore();
  for (let i = Math.ceil(paks); i > 0; i--) { c.save(); c.translate(0, i); c.fillStyle = v ? segu('#c05a24', '#7d3517', i / paks) : segu('#34548a', '#1a2c57', i / paks); c.fill(tee, 'evenodd'); c.restore(); }
  c.fillStyle = v ? yleminek(0, 0, w * .3, h, '#ffb066', '#ee8338', '#d96a25') : yleminek(0, 0, w * .3, h, '#8fc0c4', '#5c95ae', '#43759e'); c.fill(tee, 'evenodd');
  // Kuused: tagumised enne, kuusk peab täiesti kujundi peal seisma
  const j = seeme(nr * 97 + 13), hk = piir(6, 22, s * 1.3), samm = hk * .62, D = c.getTransform(), sees = (x, y) => c.isPointInPath(tee, D.a * x + D.e, D.d * y + D.f, 'evenodd'), T = v ? ['#a8431a', '#b94f1f', '#9a3a15'] : ['#24506f', '#2c5c7a', '#1e4563'];
  for (let y = samm * .5; y < h; y += samm * .62) for (let x = samm * j(); x < w; x += samm * (.75 + j() * .5)) { const o = Math.sin(x / (hk * 4.3) + y / (hk * 7.1) + nr) + Math.sin(y / (hk * 3.7) - x / (hk * 9.7) + nr * 2) * .9 + Math.sin(x / (hk * 2.1) + y / (hk * 1.7)) * .5 + j() * 1.1; if (o < -.15 || !sees(x - hk * .24, y) || !sees(x + hk * .24, y) || !sees(x, y - hk * .5)) continue; const k = hk * (.7 + j() * .5); c.fillStyle = 'rgba(10,20,50,.22)'; c.beginPath(); c.ellipse(x + k * .12, y, k * .26, k * .09, 0, 0, 7); c.fill(); kuusk(x, y, k, T[(j() * 3) | 0]); }
  c.strokeStyle = v ? '#ffe0bd' : 'rgba(205,232,240,.85)'; c.lineWidth = piir(.8, 1.6, s * .12); c.lineJoin = 'round'; c.stroke(tee);
}
function joonista(t) {
  const m = MOB(), r = vaba(), J = jark(), dw = r.w / 3, dh = (r.h + (m ? 8 : 0)) / 2, k = m ? 13 : piir(20, 29, r.h * .024), all = m ? 36 : k * 3.1, paks = m ? 3 : piir(8, 14, r.h * .011), mw = Math.max(...P.map(q => q.b[2] - q.b[0])), mh = Math.max(...P.map(q => q.b[3] - q.b[1])), s = Math.min((dw - (m ? 8 : 30)) / mw, (dh - all - paks - (m ? 8 : 26)) / mh), u = rahulik.matches ? 0 : t; KOHAD = []; let liigub = false;
  // Taust: taevas, kuu ja mets, mille alumine serv on telefonis lehe taga
  const mh0 = m ? H * .43 : H * .74, pohi = m ? r.y + r.h + 54 : H; const hor = pohi - mh0 * .84; c.drawImage(yhekorra('taevas', [m, Math.round(hor)].join(), W, H, () => { c.fillStyle = yleminek(0, 0, 0, hor, '#0b0f2d', '#1b2256', '#3b3f86', '#8a6596', '#d08f8b'); c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (const [x, y, q] of TAHED) { c.globalAlpha = (.2 + q * .35) * (1 - y); c.beginPath(); c.arc(x * W, y * hor * .9, q * (m ? .7 : 1), 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'screen'; hele(r.x + r.w * .62, hor, W * (m ? .5 : .3), '#e8976a', .45); c.globalCompositeOperation = 'source-over'; }), 0, 0, W, H);
  c.drawImage(yhekorra('mets', m, W, mh0, () => oomets(mh0, m ? .62 : piir(.9, 1.5, H / 890))), 0, pohi - mh0, W, mh0); if (pohi < H) { c.fillStyle = '#0d1936'; c.fillRect(0, pohi - 1, W, H - pohi + 1); }
  // Udu triivib aeglaselt metsa kohal
  const uduke = yhekorra('udu', '', 256, 64, () => { c.translate(128, 32); c.scale(128, 32); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(190,205,250,.2)'); g.addColorStop(1, 'rgba(190,205,250,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); });
  for (const [f, y, l, v] of [[.0, .36, .8, .006], [.5, .36, .7, .006], [.25, .7, .9, -.009], [.8, .7, .6, -.009]]) { const w = W * l, x = ((f * (W + w) + u * v) % (W + w) + W + w) % (W + w) - w; c.drawImage(uduke, x, pohi - mh0 * (1.09 - y), w, mh0 * .18); }
  P.forEach((q, i) => {
    const p = J.indexOf(i), o = seis[i] ||= {}, sx = r.x + dw * (p % 3 + .5), sy = r.y + dh * ((p / 3 | 0) + .5), x = lahene(o, 'x', sx, .14), y = lahene(o, 'y', sy, .14), v = i === on, oot = rahulik.matches ? 0 : Math.sin(u / 1500 + i * 1.9) * (m ? 1 : 3), cy = y - all / 2 + 2 + oot, mx = (q.b[0] + q.b[2]) / 2, my = (q.b[1] + q.b[3]) / 2; if (Math.abs(x - sx) + Math.abs(y - sy) > .5) liigub = true; KOHAD[i] = [x, y, dw, dh];
    // Kujund on hoiul veidi suurema sammuga mõõdus, et lehe lohistamisel ei peaks seda iga kaader uuesti joonistama
    const sq = 1.06 ** Math.ceil(Math.log(s) / Math.log(1.06)), aar = m ? 12 : 40, w = (q.b[2] - q.b[0]) * sq + aar * 2, h = (q.b[3] - q.b[1]) * sq + aar * 2 + paks, C = yhekorra('tykk' + i + v, [sq, paks].join(), w, h, () => metsatykk(q, sq, v, aar, paks, i + 1)), z = s / sq;
    if (v) hele(x, cy, Math.max(w, h) * .62 * z, METSORANZ, .26 + (rahulik.matches ? 0 : .05 * Math.sin(u / 900))); c.drawImage(C, x - ((mx - q.b[0]) * sq + aar) * z, cy - ((my - q.b[1]) * sq + aar) * z, w * z, h * z);
    const ly = y + dh / 2 - all + (m ? 14 : k * 1.05); silt(q.n, x, ly, { k, v: '#f3f6ff', s: '#101a40', l: m ? 3.5 : 5 }); silt(NAIT[mis][1](q), x, ly + (m ? 16 : k * 1.3), { k, p: 800, v: v ? '#ffc08a' : '#cfdaf5', s: '#101a40', l: m ? 3.5 : 5 });
  }); if (liigub) L.uuesti();
  if (!m) { const w = 200 * s, y = r.y + 8; c.strokeStyle = '#dfe6f5'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x + r.w - w, y - 5); c.lineTo(r.x + r.w - w, y); c.lineTo(r.x + r.w, y); c.lineTo(r.x + r.w, y - 5); c.stroke(); silt('20 km', r.x + r.w - w - 12, y + 4, { k: piir(15, 19, k * .75), p: 600, j: 'right', v: '#dfe6f5' }); }
}
const kus = (x, y) => KOHAD.findIndex(q => Math.abs(q[0] - x) < q[2] / 2 && Math.abs(q[1] - y) < q[3] / 2);
metsaleht(async () => (await metsaandmed('metsafaktid'))[0], D => {
  P = D.pargid.map(([n, a, y, r, l, te, ma, to, km, K]) => { const Q = K.map(q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([x += q[i], y += q[i + 1]]); return o; }), X = Q.flat().map(p => p[0]), Y = Q.flat().map(p => p[1]); return { n, a, y, r, l: l + te, m: ma, t: to, km, K: Q, b: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }; }); on = jark()[0];
  L = lava(joonista, { klops: (x, y) => { const i = kus(x, y); if (i >= 0) { on = i; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(kus(e.clientX, e.clientY) >= 0)); naita(); ajalugu.lisa.t = [() => P[on].n, v => { const i = P.findIndex(q => q.n === v); if (i >= 0) { on = i; naita(); } }];
}, { nupp: d => { if (d.m) { mis = d.m; on = jark()[0]; naita(); } else if (d.i) { on = +d.i; naita(); } } });
