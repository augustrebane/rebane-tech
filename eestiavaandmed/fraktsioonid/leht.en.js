// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui sageli hääletas iga kahe fraktsiooni enamus lõpphääletustel ühtemoodi. Joonisel on iga paar ühe ruuduna; valitud paari kohta on hääletused, kus enamused läksid lahku. Saadikute nimesid siin ei ole. Andmed ja enamuse reegel on failis yhis/saadikud.js
let D, R, F, A = null, B = null, koik = false, L, AASTA;      // A ja B: valitud fraktsioonid, suurem ees
const VALIK = ['for', 'against', 'abstained'], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, PAARID = {}, TOONID = ['#2b2f6c', '#4f59ac', '#98a4f0', '#eef0ff'];
/** Kahe fraktsiooni võrdlus: { koos: võrreldud hääletusi, sama: ühtemoodi, lahku: hääletused, kus enamused olid erinevad }. */
function paar(a, b) { return PAARID[[a.i, b.i].sort()] ??= R.reduce((q, _, i) => { const x = enamus(i, a.i), y = enamus(i, b.i); if (x < 0 || y < 0) return q; q.koos++; if (x === y) q.sama++; else q.lahku.push(i); return q; }, { koos: 0, sama: 0, lahku: [] }); }
const osa = q => q.koos ? q.sama === q.koos ? 100 : Math.min(99, Math.round(q.sama / q.koos * 100)) : 0, aar = Q => { const P = Q.filter(q => q.koos).map(osa); return [Math.min(...P), Math.max(...P)]; }, vahemik = Q => { const [a, b] = aar(Q); return a === b ? `${a}%` : `${a}–${b}%`; }, teised = f => F.filter(q => q !== f), voti = f => D.fraktsioonid[f.i][1];

function naita() {
  const valikud = valik('f', F.map(f => [f.i, f.n]), A && !B ? A.i : -1, 'Choose a group'); let html;
  if (B) {
    const q = paar(A, B), read = [...q.lahku].reverse().slice(0, koik ? 999 : 10); $('pealkiri').textContent = `${A.n} and ${B.n} voted the same way ${q.sama} times out of ${q.koos}`; $('alapealkiri').textContent = 'We count votes in which more than half of the members who voted in each group cast the same vote.';
    html = `${tagasiNool('All groups')}<h2>When did the majorities differ? <small>${q.lahku.length === 1 ? '1 vote' : `${q.lahku.length} votes, newest first`}</small></h2>${read.length ? `<ul class="haaletused">${read.map(i => `<li><a href="${haaletuseLink(i)}"><span>${esc(lyhem(lihtne(R[i])[0], 90))}<small>${paev(R[i][0])}</small><small class="lahku">${[A, B].map(f => `<span>${MARK(enamus(i, f.i))}${f.n} ${VALIK[enamus(i, f.i)]}</span>`).join('')}</small></span></a></li>`).join('')}</ul>` : '<p class="mut">Their majorities voted the same way every time.</p>'}${read.length < q.lahku.length ? `<button type="button" class="nupp vaikne" data-koik="1">Show all ${q.lahku.length} votes</button>` : ''}`;
  } else {
    const Q = (A ? teised(A).map(f => paar(A, f)) : F.flatMap((a, i) => F.slice(i + 1).map(b => paar(a, b)))); $('pealkiri').textContent = A ? `${A.n} voted the same way as others in ${vahemik(Q)} of votes` : `The two most similar groups voted the same way ${aar(Q)[1]} times in 100`; $('alapealkiri').textContent = A ? 'The figure depends on which group you compare it with. Tap a square in the picture to look at two groups more closely.' : `The least similar did so ${aar(Q)[0]} times in 100. The figures are for ${AASTA}. Tap a square in the picture to see which groups they are.`;
    html = `<h2>Choose a group</h2>${valikud}${A ? `<h2>${A.n} and the others <small>How often the majorities voted the same way</small></h2>${tulbaread(teised(A).map(f => { const q = paar(A, f); return [osa(q), f.n, `${osa(q)}%`, f.i]; }), 'p')}<p class="mut">Tap a row to see when the majorities differed.</p>` : ''}<h2>Seats in the Riigikogu <small>${paev(D.kuni)} ${AASTA}, 101 in all</small></h2>${faktid(HA.F.map(f => [f.n, `${f.kohti}`]))}<p class="mut">A parliamentary group needs at least five MPs elected from the list of the same party. We do not compare non-affiliated MPs, because they are not one group.</p>`;
  }
  sisuks(`${html}<p class="mut">We count the public final votes in ${AASTA}; there were ${R.length}. We compare those in which more than half of the members who voted in each group cast the same vote.</p>`); L?.nimi(`Each square is a pair of groups; the percentage shows how often their majorities voted the same way. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Uus valik: mitte midagi, üks fraktsioon või kaks. */
function vali(a = null, b = null, kirja = true) { [A, B] = b ? [a, b].sort((x, y) => F.indexOf(x) - F.indexOf(y)) : [a, null]; koik = false; if (kirja) ajalukku(A ? '#' + encodeURIComponent([A, B].filter(Boolean).map(voti).join('|')) : location.pathname); naita(); document.querySelector('.sisu').scrollTop = 0; if (document.activeElement === document.body) fookusesse(); }

/* Joonis: istungisaali seinal on hääletustabloo. Tablool on kolmnurk, kus iga rida lõpeb fraktsiooni nimega ja sama nime alt algab tema veerg. Saal on kõigile ühesugune, kohtadel ja valgusel tähendust ei ole */
const LAOS = {};
/** Osa, mis ei liigu: joonistame korra kõrvalisele lõuendile (w × h) ja kasutame seni, kuni `voti` või suurus muutub. */
function yhekorra(nimi, voti, w, h, f) {
  const D = Math.min(2, devicePixelRatio || 1, Math.max(1, 3200 / w)), k = [voti, Math.round(w), Math.round(h), D].join('|'); if (LAOS[nimi]?.k === k) return LAOS[nimi].C;
  const C = document.createElement('canvas'), oma = c; C.width = Math.max(1, Math.round(w * D)); C.height = Math.max(1, Math.round(h * D)); c = C.getContext('2d'); c.scale(D, D); f(); c = oma; LAOS[nimi] = { k, C }; return C;
}
const yleminek = (x0, y0, x1, y1, ...V) => { const g = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => g.addColorStop(i / (V.length - 1), v)); return g; };
function kolmnurk() {
  const r = vaba(), m = MOB(), n = F.length, v = m ? 3 : piir(6, 9, r.h * .009), lai2 = m && r.w > 560, aar = m ? 9 : Math.min(piir(22, 40, r.h * .036), r.w * .032), esik = m ? r.h > 250 ? 30 : 4 : r.h * .19, h = Math.min(lai2 ? 84 : m ? 54 : 152, (r.h - esik - aar * 2) / n), k = lai2 ? 18 : m ? 13 : piir(14, 32, Math.min(h * .24, r.w * .034)), nimi = F.map(f => laius(f.n, k, 700) + (m ? 16 : k * 1.5)), lai = b => Math.max(...nimi.map((w, i) => i * b + w)), ruumi = (m ? r.w : r.w * .9) - aar * 2; let b = lai2 ? h * 1.5 : m ? 68 : h * 1.62; while (b > 30 && lai(b) > ruumi) b--;
  const w = lai(b), x0 = r.x + (r.w - w) / 2, y0 = r.y + aar + Math.max(0, (r.h - esik - aar * 2 - h * n) * (m ? .5 : .62));
  return { r, m, b, h, k, v, aar, x0, y0, w, kesk: r.x + r.w / 2, T: [x0 - aar, y0 - aar, w + aar * 2, h * n - v + aar * 2], N: F.map((f, i) => [f, x0 + i * b, y0 + i * h, nimi[i] - v, h - v]), O: F.flatMap((f, i) => F.slice(0, i).map((g, j) => [f, g, x0 + j * b, y0 + i * h, b - v, h - v])) };
}
/** Saal: sein akende ja valgustitega, all kohtade kaared. `yp` on põranda algus. */
function saal({ m, kesk, T, r }, yp) {
  const pohi = m ? r.y + r.h + 60 : H, samm = m ? 92 : piir(190, 300, W * .125), y0 = m ? 0 : H * .055; c.fillStyle = yleminek(0, 0, 0, yp, '#1b2361', '#2c3885', '#3b4699'); c.fillRect(0, 0, W, H);
  for (let i = -Math.ceil(W / samm); i <= W / samm; i++) {
    // Aken: õhtutaevas ja raam
    const x = kesk + (i + .5) * samm, w = samm * .44, ya = y0 + (m ? 56 : H * .08), yb = yp - (yp - ya) * .16, kaar = () => { c.beginPath(); c.moveTo(x - w / 2, yb); c.lineTo(x - w / 2, ya + w / 2); c.arc(x, ya + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, yb); c.closePath(); };
    kaar(); c.fillStyle = yleminek(0, ya, 0, yb, '#0c1244', '#27307f', '#6d5f9f', '#c98f95'); c.fill(); c.save(); c.clip(); c.fillStyle = '#fff'; for (let j = 0; j < 7; j++) { const [a, b, d] = TERAD[(i + 40) * 7 + j]; c.globalAlpha = .25 + d * .4; c.beginPath(); c.arc(x + (a - .5) * w, ya + b * (yb - ya) * .5, .5 + d * .8, 0, 7); c.fill(); } c.globalAlpha = 1; c.restore();
    c.strokeStyle = '#4c58ad'; c.lineWidth = m ? 2 : 5; kaar(); c.stroke(); c.lineWidth = m ? 1 : 2.4; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, yb); for (let y = ya + w * .5; y < yb; y += w * .62) { c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); } c.stroke(); kast(x - w * .62, yb, w * 1.24, m ? 3 : 8, 2, '#5965bb');
    // Sammas kahe akna vahel: valgus tuleb seinalambist
    const px = kesk + i * samm, q = samm * .1; c.fillStyle = yleminek(0, y0, 0, yp, '#5b67bd', '#46529f', '#37428d'); c.fillRect(px - q, y0, q, yp - y0); c.fillStyle = yleminek(0, y0, 0, yp, '#3a4594', '#2d3780', '#252e70'); c.fillRect(px, y0, q, yp - y0);
    const ly = y0 + (yp - y0) * .36, l = m ? 46 : 130; c.globalCompositeOperation = 'screen'; hele(px, ly - l * .2, l, '#c98a4a', .55); c.globalCompositeOperation = 'source-over'; kast(px - (m ? 3 : 7), ly - (m ? 7 : 17), m ? 6 : 14, m ? 14 : 34, m ? 2 : 5, '#ffe7b8');
  }
  // Lae serv kumab kuldselt
  if (!m) { c.fillStyle = yleminek(0, 0, 0, y0, '#8a744f', '#d8b36a'); c.fillRect(0, 0, W, y0 * .72); c.fillStyle = '#f6dc9c'; c.fillRect(0, y0 * .72, W, 2); c.fillStyle = '#4b569f'; c.fillRect(0, y0 * .72 + 2, W, y0 * .28); c.fillStyle = 'rgba(40,24,40,.35)'; for (let x = kesk % (samm / 2) - samm / 2; x < W; x += samm / 2) c.fillRect(x, 0, 2, y0 * .72); c.globalCompositeOperation = 'screen'; c.fillStyle = yleminek(0, y0, 0, y0 + H * .2, 'rgba(214,160,90,.4)', 'rgba(214,160,90,0)'); c.fillRect(0, y0, W, H * .2); c.globalCompositeOperation = 'source-over'; }
  if (!m) { c.strokeStyle = 'rgba(12,16,52,.8)'; c.lineWidth = 4; c.beginPath(); for (const s of [-.34, .34]) { c.moveTo(kesk + T[2] * s, 0); c.lineTo(kesk + T[2] * s, T[1]); } c.stroke(); }
  // Põrand ja kohtade kaared, kaugemad read on väiksemad
  c.fillStyle = yleminek(0, yp, 0, pohi, '#4a3f7c', '#2b2860', '#171a48'); c.fillRect(0, yp, W, H - yp + 2); c.fillStyle = '#6a5a98'; c.fillRect(0, yp - (m ? 1 : 3), W, m ? 2 : 5); hele(kesk, yp + (m ? 6 : 20), m ? W * .5 : T[2] * .62, '#aab6f6', .34);
  const ridu = m ? 3 : 4, sk = (pohi - yp); for (let i = 0; i < ridu; i++) {
    const u = (i + 1) / ridu, rx = (m ? W * .3 : W * .2) * (1 + i * .62), ry = sk * (.2 + .24 * i), yk = yp - sk * .06, s = (m ? 9 : piir(20, 34, H * .026)) * (.62 + .5 * u), n = Math.round(rx * 2.4 / s / 1.5);
    for (let j = 0; j <= n; j++) { const a = Math.PI * (.09 + .82 * j / n), x = kesk + Math.cos(a) * rx, y = yk + Math.sin(a) * ry; if (x < -s * 2 || x > W + s * 2) continue; kast(x - s * .5, y - s * .62, s, s * 1.05, s * .26, yleminek(0, y - s * .62, 0, y + s * .43, '#6f7ccf', '#434e9f', '#2c3478')); }
    c.strokeStyle = '#151a4c'; c.lineWidth = s * .62; c.beginPath(); c.ellipse(kesk, yk + s * .82, rx * 1.02, ry, 0, .05, Math.PI - .05); c.stroke(); c.strokeStyle = '#8c76b4'; c.lineWidth = Math.max(1, s * .12); c.beginPath(); c.ellipse(kesk, yk + s * .5, rx * 1.02, ry, 0, .05, Math.PI - .05); c.stroke();
  }
}
/** Tablool on vabas nurgas kirjas, mida ruut näitab; tekst läheb reale nii, et ei ulatu nimedeni. */
function selgitus({ m, N, T, aar, h, k, v }) {
  const t = 'Square = how often they voted the same way', kk = m ? 12 : piir(16, 27, k * .9), x = T[0] + T[2] - aar - (m ? 3 : 8), vahed = N.slice(0, 3).map(q => x - q[1] - q[3] - (m ? 10 : 30)), mahub = (L, i) => laius(L, kk, 600) < vahed[Math.min(2, Math.floor((i * kk * 1.3 + kk * 1.2) / h))]; let R = [], rida = '';
  for (const s of t.split(' ')) { const q = rida ? `${rida} ${s}` : s; if (rida && (!mahub(q, R.length) || laius(q, kk, 600) > kk * 13.5)) { R.push(rida); rida = s; } else rida = q; } R.push(rida); c.textAlign = 'right'; R.forEach((L, i) => silt(L, x, T[1] + aar + (m ? kk * 1.25 : h * .36) + i * kk * 1.3, { k: kk, p: 600, j: 'right', v: '#c3cdea', l: 0 }));
}
function tabloo(Z) {
  const { m, k, v, T, N, O } = Z, nurk = m ? 9 : piir(12, 20, Z.h * .15), [x, y, w, h] = T, R = m ? 15 : 26;
  c.save(); c.shadowColor = 'rgba(6,8,34,.75)'; c.shadowBlur = m ? 14 : 46; c.shadowOffsetY = m ? 5 : 18; kast(x - (m ? 2 : 7), y - (m ? 2 : 7), w + (m ? 4 : 14), h + (m ? 4 : 14), R + (m ? 2 : 7), '#4d58a8'); c.restore(); kast(x - (m ? 2 : 7), y - (m ? 2 : 7), w + (m ? 4 : 14), h + (m ? 4 : 14), R + (m ? 2 : 7), yleminek(0, y, 0, y + h, '#8c97de', '#3f4a98', '#2c3580')); kast(x, y, w, h, R, yleminek(x, y, x + w * .5, y + h, '#131a4d', '#0c1138', '#0a0e30'));
  c.save(); c.beginPath(); c.roundRect(x, y, w, h, R); c.clip(); c.fillStyle = yleminek(x + w * .4, y, x + w, y + h * .6, 'rgba(160,176,255,0)', 'rgba(160,176,255,.1)', 'rgba(160,176,255,0)'); c.fillRect(x, y, w, h); c.restore();
  for (const [f, g, x, y, w, q] of O) {
    const p = paar(f, g), o = osa(p), sees = !A || (B ? (f === A || f === B) && (g === A || g === B) : f === A || g === A), vv = p.koos ? aste(TOONID, o / 100) : '#262d62'; c.globalAlpha = sees ? 1 : .34; c.save(); if (sees) { c.shadowColor = vv; c.shadowBlur = (m ? 5 : 20) * (.3 + o / 100); } kast(x, y, w, q, nurk, vv); c.restore(); c.fillStyle = yleminek(0, y, 0, y + q, 'rgba(255,255,255,.2)', 'rgba(255,255,255,0)', 'rgba(20,24,90,.12)'); c.beginPath(); c.roundRect(x, y, w, q, nurk); c.fill();
    const kt = Math.min(m ? k + 1 : k * 1.5, w * (m ? .4 : .29)); c.globalAlpha = sees ? 1 : .62; kiri(p.koos ? `${o}%` : '–', x + w / 2, y + q / 2 + kt * .36, kt, o >= 55 && sees ? '#10143c' : '#fff', 800); c.globalAlpha = 1; if (B && sees) { c.strokeStyle = '#fff'; c.lineWidth = m ? 2.5 : 5; c.beginPath(); c.roundRect(x, y, w, q, nurk); c.stroke(); }
  }
  for (const [f, x, y, w, q] of N) { const on = f === A || f === B; c.globalAlpha = A && !on ? .55 : 1; kast(x, y, w, q, nurk, on ? '#f3f6ff' : 'rgba(120,134,214,.2)'); c.strokeStyle = 'rgba(223,230,245,.3)'; c.lineWidth = 1; c.stroke(); kiri(f.n, x + w / 2, y + q / 2 + k * .36, k, on ? '#151a3f' : '#f3f6ff', 700); } c.globalAlpha = 1; selgitus(Z);
}
function joonista(t) {
  if (!R) return taevas(t, ['#1b2361', '#2c3885', '#3b4699'], false); const Z = kolmnurk(), { m, r, T } = Z, yp = m ? Math.max(T[1] + T[3] + 8, r.y + r.h - 22) : Math.max(H * .8, T[1] + T[3] + H * .02), paik = T.map(Math.round).join();
  c.drawImage(yhekorra('saal', [m, paik, Math.round(yp)].join(), W, H, () => saal(Z, yp)), 0, 0, W, H); const e = rahulik.matches ? .5 : .5 + .5 * Math.sin(t / 1900); hele(Z.kesk, T[1] + T[3] * .55, Math.max(T[2], T[3]) * .78, '#93a4f2', .16 + .1 * e);
  const v = 70; c.drawImage(yhekorra('tabloo', [m, paik, A?.n, B?.n].join(), T[2] + v * 2, T[3] + v * 2, () => { c.translate(v - T[0], v - T[1]); tabloo(Z); }), T[0] - v, T[1] - v, T[2] + v * 2, T[3] + v * 2);
  if (B) { const o = Z.O.find(q => q[0] === B && q[1] === A || q[0] === A && q[1] === B); if (o) { c.strokeStyle = '#fff'; for (const q of [1, 2, 3]) { c.globalAlpha = (.1 + .16 * e) * (1 - q * .22); c.lineWidth = (m ? 5 : 11) * q; c.beginPath(); c.roundRect(o[2], o[3], o[4], o[5], m ? 9 : 16); c.stroke(); } c.globalAlpha = 1; } }
}
function vajuta(x, y) { const { N, O, v } = kolmnurk(), sees = (a, b, w, h) => x >= a - v / 2 && x < a + w + v / 2 && y >= b - v / 2 && y < b + h + v / 2, o = O.find(q => sees(...q.slice(2))), n = N.find(q => sees(...q.slice(1))); if (o) vali(o[0], o[1]); else if (n) vali(n[0] === A && !B ? null : n[0]); else if (A) vali(); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { const H = await laeHaaled(); ({ D, R } = H); F = H.F.filter(f => !f.muud); } catch (e) { return viga($('info'), e); }
  AASTA = D.kuni.slice(0, 4); L = lava(joonista, { klops: vajuta }); L.osutab(true); const leitud = t => t.split('|').map(n => F.find(f => voti(f) === n)).filter(Boolean);
  $('info').onclick = e => { const b = e.target.closest('[data-f], [data-p], [data-koik], .tagasi'); if (!b) return; const f = F.find(f => f.i === +(b.dataset.f ?? b.dataset.p)); if (b.dataset.koik) { koik = true; return naita(); } if (b.dataset.p) return vali(A, f); vali(b.dataset.f && f !== A ? f : null); };
  ajalugu.on = true; ajalugu.taasta = t => { vali(...leitud(t).concat([null, null]).slice(0, 2), false); return true; }; ajalugu.taasta(kohaTunnus(location.hash));
})();
