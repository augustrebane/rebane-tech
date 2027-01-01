// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tähed telgi kohal: päris tähed, nii palju kui selles kohas palja silmaga näeb. Telkimiskohad failist metsafaktid.json, linnade valgus oo/heledus.bin (yhis/selgus.js) ja tähed oo/tahed.bin
let O, NIMED, i, TAEVAS, L, HALVIM; const KRAAD = Math.PI / 180, LINNAD3 = [['Central Tallinn', 542400, 6589000], ['Central Tartu', 659300, 6474000], ['Central Pärnu', 529300, 6471600]], umbkaudu = n => nf(Math.round(n / (n < 1000 ? 50 : 100)) * (n < 1000 ? 50 : 100));
// Taevas on 29. septembril 2026 kell 23 Eesti keskel (58,7° ja 25°): siis on ööd juba pimedad. Pilt vaatab põhja poole.
const AEG = (Date.UTC(2026, 8, 29, 20) - Date.UTC(2000, 0, 1, 12)) / 864e5, LST = (((18.697374558 + 24.06570982441908 * AEG) * 15 + 25) % 360 + 360) % 360, LAIUS = 58.7 * KRAAD;
const KUJU = [['Plough', [[206.89, 49.31], [200.98, 54.93], [193.51, 55.96], [183.86, 57.03], [178.46, 53.69], [165.46, 56.38], [165.93, 61.75], [183.86, 57.03]]], ['Cassiopeia', [[2.29, 59.15], [10.13, 56.54], [14.18, 60.72], [21.45, 60.24], [28.6, 63.67]]], ['North Star', [[37.95, 89.26]]]];
/** Tähe asimuut ja kõrgus radiaanides. */
const lind = (ra, de) => { const h = (LST - ra) * KRAAD, d = de * KRAAD, s = Math.sin(LAIUS) * Math.sin(d) + Math.cos(LAIUS) * Math.cos(d) * Math.cos(h); return [Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(LAIUS) - Math.cos(d) * Math.cos(h) * Math.sin(LAIUS)), Math.asin(s)]; };
/** Punkt pildil: vaade 20° põhjast itta ja 38° üles. */
const pildil = ([a, h]) => { const d = a - 20 * KRAAD, x = Math.cos(h) * Math.sin(d), y = Math.sin(h), z = Math.cos(h) * Math.cos(d), v = 38 * KRAAD, y1 = y * Math.cos(v) - z * Math.sin(v), q = z * Math.cos(v) + y * Math.sin(v); return q < -.2 ? null : [2 / (1 + q) * x, -2 / (1 + q) * y1]; };
/** Tähed: [heledus koos õhukihi mõjuga, x, y]; mida madalamal täht on, seda tuhmim ta paistab. */
function loeTahed(b) { const v = new DataView(b), R = []; for (let k = 0; k + 5 < b.byteLength; k += 6) { const A = lind(v.getUint16(k, true) / 65535 * 360, v.getInt16(k + 2, true) / 360), m = v.getUint8(k + 4) / 28 - 2; if (A[1] <= 0) continue; R.push([m + .2 * (1 / (Math.sin(A[1]) + .50572 * (A[1] / KRAAD + 6.07995) ** -1.6364) - 1), ...(pildil(A) || [9, 9])]); } return R.sort((a, b) => a[0] - b[0]); }
function naita() {
  const q = O[i]; $('pealkiri').textContent = `You see about ${umbkaudu(q.s)} stars`; $('alapealkiri').textContent = `${q.n}${q.kus ? `, ${q.kus}` : ''}. That is how many stars there are on a clear night without the Moon.`;
  sisuks(`${metsavalik('Choose a campsite', [...(q.linn ? [[i, `Now: ${q.n}`]] : []), ...NIMED.map(j => [j, O[j].n])], i)}${q.linn ? '' : kohalink(q.l, q.x, q.y, q.pn)}<h2>Compare with a city <small>Number of stars you see</small></h2>${tulbaread([...new Set([0, 1, 2, HALVIM, O.length - 1, i])].sort((a, b) => O[a].s - O[b].s).map(j => [O[j].s, esc(O[j].n), umbkaudu(O[j].s), j]), 'i', i, O.at(-1).s)}<p class="mut">Of the RMK (State Forest) campsites, ${esc(O.at(-1).n)} is the darkest and ${esc(O[HALVIM].n)} the lightest.</p>`);
  L?.nimi(`Night sky above a tent: about ${umbkaudu(q.s)} stars. ${q.n}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(), q = O[i], cx = r.x + r.w * .57, S = m ? 215 : 490, cy = r.y + r.h * .46, hz = m ? r.y + r.h - 10 : H - 74, u = q.linn ? [1, .72, .5][i] : piir(0, .3, (6.64 - q.piir) * .75);
  metstaust(`taevas${i}`, k => {
    const g = k.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, segu('#050716', '#2a2a4a', u)); g.addColorStop(.6, segu('#0c1130', '#5a4a5e', u)); g.addColorStop(1, segu('#1a1c46', '#c98a5c', u)); k.fillStyle = g; k.fillRect(0, 0, W, H);
    for (const [v, a, b] of TAEVAS) { if (v > q.piir) break; const x = cx + a * S, y = cy + b * S; if (x < -3 || x > W + 3 || y < -3 || y > hz) continue; k.globalAlpha = piir(.34, 1, 1.15 - v * .125); kera(x, y, (m ? .62 : .95) * Math.max(.62, 2.7 - v * .38), '#fff', k); } k.globalAlpha = 1; const must = segu('#04060f', '#1a1526', u); metsariba(hz, m ? 34 : 96, must, 17, k, 0, W, .32); k.fillStyle = must; k.fillRect(0, hz - 2, W, H);
  });
  c.lineWidth = m ? 1 : 1.6; for (const [n, P] of KUJU) { const K = P.map(p => pildil(lind(...p))).map(([a, b]) => [cx + a * S, cy + b * S]); if (K.some(p => p[1] < r.y || p[0] < (m ? 4 : r.x - 14) || p[0] > W - 4)) continue; c.strokeStyle = K.length > 1 ? 'rgba(190,206,255,.5)' : 'rgba(255,208,166,.85)'; c.beginPath(); if (K.length > 1) K.forEach((p, j) => j ? c.lineTo(...p) : c.moveTo(...p)); else c.arc(...K[0], m ? 6 : 11, 0, 7); c.stroke(); silt(n, K.reduce((s, p) => s + p[0], 0) / K.length, Math.max(...K.map(p => p[1])) + (m ? 17 : 32), { k: m ? 12 : 18, p: 650, v: '#dfe6ff' }); }
  const s = m ? 30 : 72, tx = r.x + r.w * .5, ty = hz + (m ? 4 : 30); if (!q.linn) return telgike(tx, ty, s, '#c84f0f', 1);
  const MAJAD = [[-1.3, 1.5, .9, '#14122a'], [-.3, 2, .8, '#1a1733'], [.6, 1.3, 1, '#14122a']], j = seeme(4); for (const [a, h, w, v] of MAJAD) { ruutkast(tx + a * s, ty - h * s, w * s, h * s, 2, v); for (let x = .14; x < w - .12; x += .2) for (let z = .15; z < h - .15; z += .24) if (j() < .62) ruutkast(tx + (a + x) * s, ty - h * s + z * s, s * .1, s * .13, 1, '#ffd48a'); }
}
const vali = j => { i = j; naita(); };
metsaleht(async () => { const bin = async f => { const r = await fetch(`../oo/${f}`); if (!r.ok) throw Error(f); return r.arrayBuffer(); }, [[D], h, t] = await Promise.all([metsaandmed('metsafaktid'), bin('heledus.bin'), bin('tahed.bin')]); HEL = new Uint8Array(h); TAEVAS = loeTahed(t); return D; }, D => {
  const taht = q => { q.piir = piirsuurus(heledus(q.x, q.y)); q.s = TAEVAS.filter(t => t[0] <= q.piir).length; return q; };
  O = [...LINNAD3.map(([n, x, y]) => taht({ n, x, y, linn: true })), ...D.telgid.filter(r => r[6] === 4 || r[6] === 5).map(([nr, n, , x, y, kus, l]) => taht({ nr, pn: n, n: metsanimi(nr, n), x, y, kus, l })).sort((a, b) => a.piir - b.piir)]; HALVIM = 3; i = O.length - 1;
  NIMED = [...O.keys()].filter(j => !O[j].linn).sort((a, b) => O[a].n.localeCompare(O[b].n, 'et')); L = lava(joonista, { elav: false }); naita(); ajalugu.lisa.t = [() => O[i].nr || O[i].n, v => { const j = O.findIndex(q => String(q.nr || q.n) === String(v)); if (j >= 0) vali(j); }];
}, { nupp: d => { if (d.i) vali(+d.i); }, valik: v => vali(+v) });
