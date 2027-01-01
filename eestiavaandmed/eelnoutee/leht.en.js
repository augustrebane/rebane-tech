// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eelnõude teekond Toompeale: iga tuluke on üks vastu võetud seadus, kõik alustavad korraga ja jõuavad kohale päris kuupäevade järgi. Fail eelnoutee.json (tooriistad/avaandmed/parlament.py): [number, nimi, nimi inglise keeles, 0 valitsus, 1 komisjon, 2 fraktsioon, 3 saadikud, 4 muu, algatamise päev, päevi esimese lugemise lõpuni, teise lugemise lõpuni ja vastuvõtmiseni]
let R, PAEVAD, j, on = null, L, riba, POOL;
const en = document.documentElement.lang === 'en', nimi = q => (en ? q[2] : q[1]) || `Bill ${q[0]}`, KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], keskmine = V => { V = V.filter(v => v !== null).sort((a, b) => a - b); const n = V.length; return n ? Math.round((V[(n - 1) >> 1] + V[n >> 1]) / 2) : 0; };
const vastu = q => { const d = new Date(Date.parse(q[4]) + q[7] * 864e5); return `${d.getUTCDate()} ${KUUL[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }, paevi = n => `${nf(n)} ${n === 1 ? 'day' : 'days'}`, valmis = d => R.filter(q => q[7] <= d).length;
const tekst = d => `Within ${nf(d)} days, ${nf(valmis(d))} ${valmis(d) === 1 ? 'bill has' : 'bills have'} become law`;
function pealkiri() { $('pealkiri').textContent = tekst(PAEVAD[j]); L?.nimi(`A path leads up to Toompea Castle; each light is one law. ${$('pealkiri').textContent}; there are ${R.length} in all.`); L?.uuesti(); }
function sisu() {
  const q = on === null ? null : R[on], S = [R.map(q => q[5]), R.map(q => q[5] === null || q[6] === null ? null : q[6] - q[5]), R.map(q => q[6] === null ? null : q[7] - q[6])].map(keskmine), jrk = R.map((_, i) => i).sort((a, b) => R[a][7] - R[b][7]), read = I => tulbaread(I.map(i => [R[i][7], esc(nimi(R[i])), nf(R[i][7]), i]), 'i', on ?? -1), K = ['Government bills:', 'Committee bills:', 'Group bills:', 'MPs’ bills:'].map((t, k) => [keskmine(R.filter(q => q[3] === k).map(q => q[7])), t, R.filter(q => q[3] === k).length]).filter(r => r[2] > 4);
  sisuks(`<div class="valitud" role="status">${q ? `<b>${esc(nimi(q))}</b><span>${paevi(q[7])}, passed on ${vastu(q)}</span>` : '<span>Tap a light in the picture to see which law it is.</span>'}</div>
    <h2>Where does the time go? <small>Days within which half of the laws completed this part</small></h2>${seisuread([[S[0], 'Up to first reading', nf(S[0])], [S[1], 'Then to second reading', nf(S[1])], [S[2], 'Then to adoption', nf(S[2])]])}
    <h2>Fastest <small>Days from introduction to adoption</small></h2>${read(jrk.slice(0, 5))}<h2>Slowest <small>Days from introduction to adoption</small></h2>${read(jrk.slice(-5).reverse())}
    <h2>Whose bills? <small>Days within which half of the adopted bills became law</small></h2>${seisuread(K.map(([v, t, n]) => [v, `${t} ${n}`, nf(v)]))}<p class="mut">The data do not say why some bills took longer. Speed does not show whether a law is good.</p>`);
}
/* Joonis */
const SUVA = Array.from({ length: 900 }, (_, k) => [(k * .61803) % 1, (k * .754877) % 1, (k * .56984) % 1]), seis = {}, TUL = [], AKEN = [27, 13];
let RADA;
/** Rada mäest üles: punktid ühtlase vahega, lugemised on kolmandikel. */
function rada(r, m) {
  const v = [r.x, r.y, r.w, r.h].map(Math.round).join(); if (RADA?.v === v) return RADA; const P = [], k = ([x, y]) => [r.x + x * r.w, r.y + y * r.h], S = [[[.13, .93], [.45, 1], [1.02, 1], [.9, .8]], [[.82, .665], [.42, .79], [.15, .68]], [[-.03, .605], [.16, .5], [.5, .455]]]; let a = S[0][0];
  for (const s of S) { const q = [a, ...s.slice(-3)], Q = []; for (let u = 0; u <= 60; u++) { const t = u / 60, g = 1 - t; Q.push(k([0, 1].map(i => g ** 3 * q[0][i] + 3 * g * g * t * q[1][i] + 3 * g * t * t * q[2][i] + t ** 3 * q[3][i]))); } let D = [0]; Q.forEach((p, i) => { if (i) D.push(D[i - 1] + Math.hypot(p[0] - Q[i - 1][0], p[1] - Q[i - 1][1])); }); for (let n = 0, i = 0; n < 60; n++) { const d = D.at(-1) * n / 60; while (D[i + 1] < d) i++; const f = (d - D[i]) / (D[i + 1] - D[i] || 1); P.push([Q[i][0] + (Q[i + 1][0] - Q[i][0]) * f, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * f]); } a = q[3]; }
  P.push(k(a)); const w = m ? 24 : 54, l = Math.min(r.w * .8, m ? 300 : 640), h = Math.min(r.h * .3, l * .36), y = r.y + r.h * .43, x = r.x + r.w / 2 + (m ? 12 : 20) - l / 2; RADA = { v, P, w, loss: { x, y, l, h } }; return RADA;
}
/** Koht rajal: `u` on 0 kuni 3 (lugemised on täisarvudel), `s` nihe raja keskelt. */
const rajal = (P, u, s) => { const n = piir(0, 179.99, u * 60), i = n | 0, f = n - i, a = P[i], b = P[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + (b[0] - a[0]) * f - (b[1] - a[1]) / d * s, a[1] + (b[1] - a[1]) * f + (b[0] - a[0]) / d * s]; };
/** Kui kaugel on eelnõu päeval `d`. */
const kaugel = (q, d) => { let a = 0, u = 0; for (const [p, v] of [[q[5], 1], [q[6], 2], [q[7], 3]]) { if (p === null) continue; if (d < p) return u + (v - u) * (d - a) / (p - a || 1); a = p; u = v; } return 3; };
function aknad({ x, y, l, h }, n) { const [a, b] = AKEN, read = Math.ceil(R.length / a), i = n % a, k = n / a | 0; return [x + l * .05 + (i + .5) * l * .9 / a, y - h * .1 - (k + .5) * h * .84 / Math.max(b, read), l * .9 / a, h * .84 / Math.max(b, read)]; }
function maastik(t, r, m, { P, w, loss: S }) {
  taevas(t, ['#0a0e2b', '#1f2358', '#4a3a78']);   const g = c.createLinearGradient(0, S.y - 20, 0, H); g.addColorStop(0, '#3d3a66'); g.addColorStop(1, '#1d2145'); taida(g, () => { c.moveTo(0, H); c.lineTo(0, S.y + (m ? 46 : 110)); c.quadraticCurveTo(r.x + r.w * .04, S.y + 4, S.x - (m ? 10 : 30), S.y - 2); c.lineTo(S.x + S.l + (m ? 6 : 20), S.y - 2); c.quadraticCurveTo(r.x + r.w, S.y + 6, W, S.y + (m ? 40 : 90)); c.lineTo(W, H); });
  // Loss ja Pikk Hermann
  const tw = S.l * .075, tx = S.x - tw * .55; kast(tx - tw / 2, S.y - S.h * 1.42, tw, S.h * 1.42, 2, '#54497f'); for (let i = 0; i < 4; i++) kast(tx - tw * .6 + i * tw * .32, S.y - S.h * 1.5, tw * .22, S.h * .12, 1, '#54497f'); kriips('#a9a0d4', m ? 1.2 : 2, () => { c.moveTo(tx, S.y - S.h * 1.45); c.lineTo(tx, S.y - S.h * 1.78); }); ['#2f7fd6', '#0a0c1c', '#f3f6ff'].forEach((v, i) => { c.fillStyle = v; c.fillRect(tx + 1, S.y - S.h * 1.78 + i * S.h * .055, S.l * .075, S.h * .055); });
  taida('#4e3c68', () => { c.moveTo(S.x - 2, S.y - S.h); c.lineTo(S.x + S.l * .04, S.y - S.h * 1.15); c.lineTo(S.x + S.l * .96, S.y - S.h * 1.15); c.lineTo(S.x + S.l + 2, S.y - S.h); }); taida('#6d4f73', () => { c.moveTo(S.x + S.l * .34, S.y - S.h * .99); c.lineTo(S.x + S.l / 2, S.y - S.h * 1.27); c.lineTo(S.x + S.l * .66, S.y - S.h * .99); }); kast(S.x, S.y - S.h, S.l, S.h, 2, '#664a6e'); c.fillStyle = '#8f6c8d'; c.fillRect(S.x - 2, S.y - S.h - 1, S.l + 4, m ? 2 : 4);
  // Rada ja puud
  const joon = (v, l) => kriips(v, l, () => P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p))); joon('rgba(10,12,38,.45)', w + (m ? 6 : 12)); joon('#6c639c', w); joon('#7d74ad', w * .8);
  SUVA.slice(0, m ? 70 : 110).map(([a, b, e]) => [r.x - 10 + a * (r.w + 20), S.y + 8 + b * (H - S.y), e]).filter(([x, y]) => y < r.y + r.h + 30 && P.every((p, i) => i % 6 || Math.hypot(p[0] - x, (p[1] - y) * 1.4) > w * 1.15)).sort((a, b) => a[1] - b[1]).forEach(([x, y, e]) => { const h = (m ? 15 : 34) * (.75 + e * .6); for (const [u, s] of [[0, .3], [.3, .24], [.58, .17]]) taida(segu('#28305e', '#3c4a78', e), () => { c.moveTo(x - h * s, y - h * u); c.lineTo(x, y - h * (u + .45)); c.lineTo(x + h * s, y - h * u); }); });
}
function joonista(t) {
  const m = MOB(), r = vaba(); if (!R) return taevas(t, ['#0a0e2b', '#1f2358', '#4a3a78']); const K = rada(r, m), d0 = PAEVAD[j], d = lahene(seis, 'd', d0, .09), { P, w, loss: S } = K, tr = m ? 2 : 3.6; if (Math.abs(d - d0) > .05) L.uuesti(); maastik(t, r, m, K);
  const V = R.map((q, i) => kaugel(q, d)), n = V.filter(v => v >= 3).length; hele(S.x + S.l / 2, S.y - S.h * .5, S.l * .7, '#ffcf7a', .3 * n / R.length);
  for (let i = 0; i < AKEN[0] * Math.max(AKEN[1], Math.ceil(R.length / AKEN[0])); i++) { const [x, y, a, b] = aknad(S, i); c.fillStyle = '#3d2f57'; c.fillRect(x - a * .3, y - b * .36, a * .6, b * .72); }
  for (let k = 0; k < 4; k++) { const [x, y] = P[Math.min(180, k * 60)]; if (k < 3 && k) hele(x, y, w * 1.6, '#c9c0ff', .28); }
  const T = new Path2D(), A = new Path2D(); let uus = 0;
  R.forEach((q, i) => { const v = V[i], s = SUVA[i], o = TUL[i] ||= {}; if (v >= 3) { const [x, y, a, b] = aknad(S, o.jrk), f = lahene(o, 'f', 1, .08); if (o.f0 === undefined || rahulik.matches) o.f0 = 1; const [px, py] = P[180], X = px + (x - px) * f, Y = py + (y - py) * f - Math.sin(f * Math.PI) * S.h * .3; o.x = X; o.y = Y; if (f < .98) { uus = 1; T.moveTo(X + tr, Y); T.arc(X, Y, tr, 0, 7); } else A.rect(x - a * .3, y - b * .36, a * .6, b * .72); return; }
    o.f = 0; let [x, y] = rajal(P, v, (s[0] - .5) * w * .8); const e = Math.max(0, 1 - v * 5); if (e) { const [a, b] = tapiKoht(i, m ? 4.1 : 7.4); x += (P[0][0] + a - x) * e; y += (P[0][1] + b * .9 - y) * e; } y += Math.sin(t / 420 + s[1] * 40) * (m ? .5 : 1.1); o.x = x; o.y = y; T.moveTo(x + tr, y); T.arc(x, y, tr, 0, 7); });
  c.fillStyle = 'rgba(255,186,92,.2)'; c.lineWidth = m ? 5 : 10; c.strokeStyle = 'rgba(255,190,100,.16)'; c.stroke(T); c.fillStyle = '#ffd792'; c.fill(T); c.fillStyle = '#ffd98a'; c.fill(A); if (uus) L.uuesti();
  // Peatused: mitu seadust on sellest juba möödas
  const k = m ? 12.5 : 18, k2 = m ? 19 : 34, moodas = v => V.filter(x => x >= v).length, peatus = (x, y, a, b, j) => { silt(a, x, y, { k: k2, p: 800, j, v: '#ffe0ae' }); silt(b, x, y + k + 2, { k, p: 700, j, v: '#e8ecff' }); }; const [p1, p2] = [P[60], P[120]];
  peatus(p1[0] - w * .85, p1[1] + (m ? 6 : 6), nf(moodas(1)), '1st reading', 'right'); peatus(p2[0] + w * .85, p2[1] - (m ? 18 : 34), nf(moodas(2)), '2nd reading', 'left'); silt('Introduced', P[0][0] - w * .5, P[0][1] - Math.max(w * .5 + (m ? 7 : 12), (m ? 46 : 88) * (1 - d / 12)), { k, p: 700, j: 'left', v: '#e8ecff' }); peatus(S.x + S.l / 2, S.y + (m ? 13 : 24), nf(n), 'Law', 'center');
  silt(`Day ${nf(Math.round(d))}`, r.x + r.w, r.y + (m ? 15 : 34), { k: m ? 21 : 44, p: 800, j: 'right' });
  if (on !== null) { const o = TUL[on], q = R[on]; ketas(o.x, o.y, tr * 2.6, 'rgba(255,255,255,.35)'); ketas(o.x, o.y, tr * 1.6, '#fff'); margis(o.x, o.y - (m ? 62 : 86), 'From bill to law', paevi(q[7])); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading laws …</p>'; let a; try { a = await andmed('eelnoutee'); } catch (e) { return viga($('info'), e); }
  R = a.read; const mx = Math.max(...R.map(q => q[7])); R.map((q, i) => [q[7], i]).sort((a, b) => a[0] - b[0]).forEach(([, i], n) => { TUL[i] = { jrk: n }; }); PAEVAD = []; for (let d = 0; d < mx; d += d < 300 ? 10 : 50) PAEVAD.push(d); PAEVAD.push(Math.ceil(mx / 10) * 10); POOL = keskmine(R.map(q => q[7])); j = PAEVAD.findIndex(d => d >= POOL);
  $('alapealkiri').textContent = `The current Riigikogu has passed ${R.length} laws. Half of them took up to ${POOL} days.`;
  L = lava(joonista, { klops: (x, y) => { const q = TUL.map((o, i) => [Math.hypot(o.x - x, o.y - y), i]).sort((a, b) => a[0] - b[0])[0]; on = q[0] < 24 && q[1] !== on ? q[1] : null; sisu(); L.uuesti(); } });
  riba = ajariba({ min: 0, max: PAEVAD.length - 1, v: j, nimi: 'Days since introduction', tekst: v => paevi(PAEVAD[v]), silt: v => nf(PAEVAD[v]), margid: [0, 100, 200, 300, PAEVAD.at(-1)].map(d => [PAEVAD.indexOf(d), nf(d)]).filter(q => q[0] >= 0), mangi: 7, puhkab: j, muutus: v => { j = v; pealkiri(); } });
  ajalugu.lisa.i = [() => on === null ? '' : R[on][0], n => { const i = R.findIndex(q => String(q[0]) === n); on = i < 0 ? null : i; sisu(); L.uuesti(); }]; $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; on = +b.dataset.i === on ? null : +b.dataset.i; sisu(); L.uuesti(); }; pealkiri(); sisu(); pysikorgus(() => PAEVAD.map(d => [tekst(d), $('alapealkiri').textContent]));
})();
