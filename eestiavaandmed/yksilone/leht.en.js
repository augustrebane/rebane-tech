// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Üksildane lõke: lõke on keskel, ringid näitavad kaugust ja ikoonid on õiges suunas. Fail metsalokked.json (tooriistad/avaandmed/metsalehed.py), kaugused linnulennult
let K, NIMED, i = 0, L; const seis = {}, lyhike = n => n.replace(/ (lõkkekoht|telkimisala|telkimisalad|campfire site|camping site|campsite).*$/, ''), POOLED = () => K[K.length >> 1].d;
function naita() {
  const q = K[i]; $('pealkiri').textContent = `The nearest house is ${vm(q.d)} away`; $('alapealkiri').textContent = `${q.n}, ${q.kus}. ${i ? '' : 'The furthest of all RMK (State Forest) campfire sites.'}`.trim();
  sisuks(`${metsavalik('Choose a campfire site', NIMED.map(j => [j, K[j].n]), i)}${faktid([['Nearest house', `${vm(q.d)} ${ilmakaar(q.s)}`], [`Nearest stop: ${esc(q.bn)}`, `${vm(q.b)} ${ilmakaar(q.bs)}`], [`Nearest other campfire: ${esc(lyhike(q.ln))}`, `${vm(q.l)} ${ilmakaar(q.ls)}`]])}${kohalink(4, q.x, q.y, q.n)}
<h2>Furthest from any house <small>Distance to the nearest house</small></h2>${tulbaread(K.slice(0, 10).map((u, j) => [u.d, esc(lyhike(u.n)), vm(u.d), j]), 'i', i)}<p class="mut">At half of the RMK campfire sites the nearest house is closer than ${vm(POOLED())}.</p>`);
  L?.nimi(`${q.n}: house ${vm(q.d)} ${ilmakaar(q.s)}, stop ${vm(q.b)} ${ilmakaar(q.bs)}, next campfire ${vm(q.l)} ${ilmakaar(q.ls)}.`); L?.uuesti();
}
const majake = (x, y, s, v) => { ruutkast(x - s * .42, y - s * .1, s * .84, s * .56, 1, v); c.beginPath(); c.moveTo(x - s * .62, y - s * .06); c.lineTo(x, y - s * .58); c.lineTo(x + s * .62, y - s * .06); c.fill(); ruutkast(x - s * .1, y + s * .1, s * .2, s * .36, 0, '#151a3f'); };
const buss = (x, y, s, v) => { ruutkast(x - s * .6, y - s * .4, s * 1.2, s * .74, s * .14, v); for (const a of [-.46, -.14, .18]) ruutkast(x + a * s, y - s * .27, s * .26, s * .24, 1, '#151a3f'); for (const a of [-.32, .32]) { kera(x + a * s, y + s * .36, s * .14, '#151a3f'); kera(x + a * s, y + s * .36, s * .08, v); } };
function joonista(t) {
  const m = MOB(), r = vaba(), q = K[i], cx = r.x + r.w / 2, cy = r.y + r.h / 2 + (m ? 2 : 0), R = Math.min(r.w / 2 - (m ? 50 : 90), r.h / 2 - (m ? 16 : 40)), mx = Math.max(q.d, q.b, q.l), samm = [100, 200, 500, 1000, 2000, 5000].find(s => mx / s <= 5) || 5000, M = lahene(seis, 'm', mx, .14), s = R / M, z = m ? 17 : 34;
  metstaust('lagendik', k => { k.fillStyle = '#0d1434'; k.fillRect(0, 0, W, H); const j = seeme(91), h = m ? 15 : 34, P = []; for (let y = 0; y < H + h; y += h * .62) for (let x = -10; x < W + 10; x += h * .66) P.push([x + j() * h * .5, y + j() * h * .3]); for (const [x, y] of P) { const d = Math.hypot(x - cx, y - h / 2 - cy) / (R * 1.15), u = h * (.75 + j() * .5); if (d > .11) kuusk(x, y, u, segu('#2e3a62', '#111a42', piir(0, 1, d)), k); } });
  hele(cx, cy, R * .9, METSORANZ, .28); c.setLineDash([3, 5]); c.strokeStyle = 'rgba(223,230,245,.3)'; c.lineWidth = 1; for (let n = 1; n * samm <= M * 1.06; n++) { c.beginPath(); c.arc(cx, cy, n * samm * s, 0, 7); c.stroke(); } c.setLineDash([]); leegike(cx, cy + (m ? 6 : 14), m ? 13 : 32, t);
  const O = [[q.d, q.s, 'House', majake, '#ffd89a'], [q.b, q.bs, 'Stop', buss, '#a9c4ff'], [q.l, q.ls, 'Next campfire', (x, y, a) => leegike(x, y + a * .4, a * .6, t + 500), METSORANZ]].map(([d, a, n, f, v]) => { const e = Math.max(d * s, m ? 30 : 70), u = a * Math.PI / 180; return { d, n, f, v, sx: Math.sin(u), sy: -Math.cos(u), x: cx + Math.sin(u) * e, y: cy - Math.cos(u) * e }; });
  // Kui kaks ikooni satuvad kokku, nihkub kaugem natuke väljapoole
  const J = [...O].sort((a, b) => a.d - b.d); J.forEach((o, j) => { for (let g = 0; g < 40 && J.slice(0, j).some(p => Math.hypot(p.x - o.x, p.y - o.y) < z * 1.75); g++) { o.x += o.sx * 2; o.y += o.sy * 2; } });
  const B = [[cx - (m ? 16 : 36), cy - (m ? 20 : 44), cx + (m ? 16 : 36), cy + (m ? 12 : 26)], ...O.map(o => [o.x - z * .7, o.y - z * .7, o.x + z * .7, o.y + z * .7])], vaba1 = b => !B.some(o => b[0] < o[2] + 1 && b[2] > o[0] - 1 && b[1] < o[3] + 1 && b[3] > o[1] - 1);
  for (const o of O) { c.strokeStyle = o.v + '88'; c.lineWidth = m ? 1.3 : 2.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(o.x, o.y); c.stroke(); } for (const o of O) { kera(o.x, o.y, z * .86, 'rgba(13,20,52,.88)'); o.f(o.x, o.y, z, o.v); }
  for (const { x, y, n, d, v } of O) {
    const k = m ? 12 : 18, w = Math.max(laius(n, k, 600), laius(vm(d), k * 1.1, 800)) / 2, h = k * 2.35, V = [[x, y + z * .95], [x, y - z * .95 - h], [x + z + w, y - h / 2], [x - z - w, y - h / 2], [x + z + w, y + h * .2], [x - z - w, y - h * 1.2], [x + z + w, y - h * 1.2], [x - z - w, y + h * .2], [x, y + z * .95 + h], [x, y - z * .95 - h * 2], [x + w * 1.6 + z, y + h * .9], [x - w * 1.6 - z, y + h * .9], [x + w * 1.6 + z, y - h * 1.9], [x - w * 1.6 - z, y - h * 1.9]].map(([a, b]) => [piir(r.x + w, r.x + r.w - w, a), b]);
    const [a, b] = V.find(([a, b]) => b > r.y - 4 && b + h < r.y + r.h + 12 && vaba1([a - w, b, a + w, b + h])) || V[0]; B.push([a - w, b, a + w, b + h]); silt(n, a, b + k, { k, p: 600, v: '#dfe6f5', s: '#0d1434' }); silt(vm(d), a, b + k * 2.2, { k: k * 1.1, p: 800, v, s: '#0d1434' });
  }
  silt(`The rings are ${vm(samm)} apart`, m ? r.x + 2 : r.x + r.w, r.y + (m ? 12 : 10), { k: m ? 11.5 : 16, p: 600, v: '#c3cdea', j: m ? 'left' : 'right', s: '#0d1434' });
}
const vali = j => { i = j; naita(); };
metsaleht(async () => { const [D] = await metsaandmed('metsalokked'); return D; }, D => {
  K = D.read.map(([nr, n, d, s, b, bs, bn, l, ls, ln, kus, x, y, lnr]) => ({ nr, n: metsanimi(nr, n), d, s, b, bs, bn, l, ls, ln: metsanimi(lnr, ln), kus, x, y })); NIMED = [...K.keys()].sort((a, b) => K[a].n.localeCompare(K[b].n, 'et')); L = lava(joonista, {}); naita();
  ajalugu.lisa.t = [() => K[i].nr, v => { const j = K.findIndex(q => String(q.nr) === String(v)); if (j >= 0) vali(j); }];
}, { nupp: d => { if (d.i) vali(+d.i); }, valik: v => vali(+v) });
