// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kari: Eesti kaart, kus iga lehm on 1000 looma. Lehmad on maakonna sees juhuslikes kohtades, tumedam roheline tähendab vähem loomi
const MKN = Object.values(MAAKOND), LIIK = { veis: ['All cattle', 'cattle'], piim: ['Dairy cows', 'dairy cows'] };
let D, L, riba, RAHVAS, A0, A1, mk = 4, liik = 'veis', aasta, KOHAD, MKT, SERV;      // RAHVAS[i]: inimesi maakonnas samal hetkel kui viimane loomade arv
const arv = v => nf(Math.round(v * 1000)), siinsed = () => D[liik].mk[aasta - A0], sajale = i => D[liik].mk.at(-1)[i] * 1e5 / RAHVAS[i];
function naita() {
  const d = siinsed(), E = D[liik], v = d[mk], kokku = E.eesti[aasta - E.algus], uus = aasta === A1 && !!RAHVAS, nimi = MKN[mk], [, mida] = LIIK[liik], hulk = Math.max(...E.eesti), R = d.map((v, i) => [v, MKN[i], arv(v), i]).sort((a, b) => b[0] - a[0]);
  $('pealkiri').textContent = uus ? `${nimi} has ${Math.round(sajale(mk))} ${mida} per 100 people` : `${nimi} had ${arv(v)} ${mida}`;
  $('alapealkiri').textContent = uus ? `At the end of ${aasta} it had ${arv(v)} animals and ${nf(RAHVAS[mk])} people. ${liik === 'veis' ? 'Cattle are cows, bulls and calves together.' : 'A dairy cow is a cow that gives milk.'} Tap your county.` : `This was at the end of ${aasta}. All of Estonia had ${arv(kokku)}.`;
  sisuks(`${valik('l', Object.entries(LIIK).map(([k, q]) => [k, q[0]]), liik, 'Animals')}<h2>How many animals are there in each county? <small>At the end of ${aasta}</small></h2>${tulbaread(R, 'm', mk)}${uus ? `<h2>Where are there the most animals per person? <small>Animals per 100 people at the end of ${aasta}</small></h2>${seisuread(MKN.map((n, i) => [sajale(i), n, nf(Math.round(sajale(i))), i === mk]).sort((a, b) => b[0] - a[0]).filter((r, i) => i < 5 || r[3]))}` : ''}<h2>How many animals are there in all of Estonia?</h2><div id="graafik"></div>${faktid([[`Highest number, in ${E.algus + E.eesti.indexOf(hulk)}`, arv(hulk)]])}`);
  aastagraaf($('graafik'), { algus: E.algus, V: E.eesti, nimi: 'Animals in Estonia by year', loe: v => arv(v), esile: aasta, vali: y => riba.sea(Math.max(y, A0)) });
  L?.nimi(`Map of Estonia with cows. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Lehmade kohad maakonna sees, kaardi ühikutes: iga järgmine võimalikult kaugel eelmistest ja mitte päris piiri ääres. */
function laoKohad() {
  const ruum = 4.4 / 57.6; KOHAD = MKUJU.map(({ i, O }) => {
    let s = 900 + i * 77; const u = () => (s = s * 16807 % 2147483647) / 2147483647, P = [], S = O.reduce((a, v) => a + v.pind, 0), vaja = Math.ceil(Math.max(...Object.values(D).flatMap(E => E.mk.map(r => r[i])))) + 1, SUUR = new Map(O.map(v => { const K = [...v.K].sort((a, b) => ringiPind(b) - ringiPind(a))[0], X = K.map(p => p[0]), Y = K.map(p => p[1]); return [v, [K, Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]]; }));
    while (P.length < vaja) { let parim = -1, koht; for (let k = 0; k < 26; k++) { let w = u() * S, v = O[0]; for (v of O) if ((w -= v.pind) < 0) break; const [K, a, b, d, e] = SUUR.get(v), x = a + u() * (d - a), y = b + u() * (e - b); if (![0, ruum, -ruum].every(z => ringeSees([K], x + z, y))) continue; const kaugus = Math.min(1, ...P.map(q => (q[0] - x) ** 2 + ((q[1] - y) * 1.3) ** 2)); if (kaugus > parim) { parim = kaugus; koht = [x, y, u()]; } } if (!koht) break; P.push(koht); } return P;
  });
  // Sildi koht maakonna kohal: keskelt ja põhjapiirist kõrgemal; pisikesed laiud ei loe
  SERV = MKUJU.map(({ O }) => { const S = O.reduce((a, v) => a + v.pind, 0); return [O.reduce((a, v) => a + v.x * v.pind, 0) / S, Math.min(...O.flatMap(v => v.K).filter(K => ringiPind(K) > S * .02).flat().map(p => p[1])), ...[0, 1].flatMap(i => { const Q = O.flatMap(v => v.K).flat().map(p => p[i]); return [Math.min(...Q), Math.max(...Q)]; })]; });
}
/* ---- Joonis ---- */
const TEED = {}, tee = (d, v, l) => { const p = TEED[d] ??= new Path2D(d); if (l) { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } else { c.fillStyle = v; c.fill(p); } }, ell = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); };
/** Lehm küljelt: `v` on karva värv ja `l` laikude värv; ühik on umbes 1/110 lehma laiusest. */
function lehm(v, l) {
  const n = segu(v, '#5a4a70', .28), keha = 'M-47-62C-46-76-30-74-14-72 4-70 20-76 36-74L52-86 60-66C48-58 46-42 34-36 14-28-14-30-34-34-46-38-48-50-47-62z';
  ell(0, 1, 56, 6, 0, 'rgba(5,10,25,.35)'); tee('M-46-66C-58-60-54-40-55-30', n, 3.2); ell(-55, -26, 3.6, 7, .1, l); for (const [a, b] of [[-30, 9], [28, 8]]) kast(a, -36, b, 37, 3, n); for (const [a, b] of [[-42, 9.5], [17, 8.5]]) { kast(a, -38, b, 39, 3, v); kast(a, -4, b, 5, 2, l); } for (const [a, b] of [[-30, 9], [28, 8]]) kast(a, -4, b, 5, 2, l);
  ell(-19, -32, 10, 8.4, 0, '#f5a9a5'); for (const a of [-24, -19, -14]) kast(a - 1.3, -26, 2.8, 5.5, 1.4, '#e88f8d'); tee(keha, v); c.save(); c.clip(TEED[keha]); ell(-28, -66, 15, 12, .3, l); ell(6, -50, 15, 12, -.4, l); ell(34, -72, 9, 12, .2, l); ell(-44, -42, 8, 9, 0, l); c.fillStyle = 'rgba(70,40,90,.13)'; c.fillRect(-60, -42, 120, 20); c.restore();
  tee('M52-92Q50-101 56-103 55-97 58-92z', '#e9dcc0'); ell(48, -88, 7, 3.6, -.5, l); tee('M50-92C58-97 66-92 69-84L76-71C76-62 64-62 60-68L50-78z', v); tee('M50-92C56-96 62-94 64-90Q60-80 54-80z', l); ell(70, -68, 7.6, 6, .6, '#f5b7ac'); ell(72, -69, 1.2, 1.2, 0, '#8b4a55'); ell(63.5, -84, 1.9, 1.9, 0, '#1a1a35');
}
let lehmad = {}; function lehmapilt(w, i) { const D2 = c.canvas.width / W, voti = `${w.toFixed(1)}|${D2}`; let q = lehmad[i]; if (q?.voti === voti) return q; q = lehmad[i] = document.createElement('canvas'); q.voti = voti; q.width = Math.ceil(w * 1.35 * D2); q.height = Math.ceil(w * 1.1 * D2); const vana = c; c = q.getContext('2d'); c.scale(D2, D2); c.translate(w * .62, w * .98); c.scale(w / 125, w / 125); lehm(...(i ? ['#f4e6d2', '#7a4a30'] : ['#f7f2e7', '#2c2b4a'])); c = vana; return q; }
function karjamaa() {
  const m = MOB(), d = siinsed(), mx = Math.max(...D[liik].mk.flat()); c.fillStyle = 'rgba(11,15,45,.2)'; c.fillRect(0, 0, W, H);
  kaardil(() => {
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(11,20,45,.75)'; c.lineWidth = px(m ? .8 : 1.3); MKT.forEach((p, i) => { c.fillStyle = aste(['#1d3a4c', '#2c6a52', '#5fa05a'], d[i] / mx); c.globalAlpha = i === mk ? .95 : .72; c.fill(p); c.globalAlpha = 1; c.stroke(p); });
    c.lineWidth = px(m ? 2 : 3); c.strokeStyle = '#ff9a5c'; c.stroke(MKT[mk]);
  });
  const w = m ? Math.max(8, 13.5 * kilomeeter() / .985) : 25 * Math.min(1.7, kilomeeter() / 2.13), P = KOHAD.flatMap((K, i) => K.slice(0, Math.max(1, Math.round(d[i])))).map(([x, y, s]) => [PIND.x + x * PIND.s, PIND.y + y * PIND.s, s]).sort((a, b) => a[1] - b[1]);
  for (const [x, y, s] of P) { c.save(); c.translate(x, y); if (s * 10 % 1 > .5) c.scale(-1, 1); c.drawImage(lehmapilt(w, +(s > .72)), -w * .62, -w * .6, w * 1.35, w * 1.1); c.restore(); }
}
function joonista() {
  const m = MOB(), r = vaba(); joonistaPind(); vahele('kari', [liik, aasta, mk].join(), karjamaa);
  const nimi = MKN[mk], t = arv(siinsed()[mk]), k = m ? 13 : piir(18, 26, kilomeeter() * 8), a = laius(nimi + ' ', k, 800), w = a + laius(t, k, 800) + k * 1.3, h = k * 1.75, [u, v, x0, x1, y0, y1] = SERV[mk], x = piir(r.x, r.x + r.w - w, PIND.x + u * PIND.s - w / 2), y = Math.max(r.y + (SUUM.z > 1 ? 52 : 0), PIND.y + v * PIND.s - h - (m ? 5 : 9));
  hoia(mk, PIND.x + (x0 + x1) / 2 * PIND.s, PIND.y + (y0 + y1) / 2 * PIND.s); if (PIND.x + x1 * PIND.s < vasakult() || PIND.x + x0 * PIND.s > W || PIND.y + y1 * PIND.s < r.y || PIND.y + y0 * PIND.s > r.y + r.h) return; // suurendatud kaardil on valitud maakond ekraanist väljas
  kast(x, y, w, h, h / 2, 'rgba(11,15,45,.88)'); c.lineWidth = 1.4; c.strokeStyle = '#ff9a5c'; c.stroke(); silt(nimi, x + k * .65, y + h * .68, { k, p: 800, j: 'left', l: 0 }); silt(t, x + k * .65 + a, y + h * .68, { k, p: 800, j: 'left', v: '#ffc79c', l: 0 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('kari'), laeVallad(), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  D = Object.fromEntries(a.read.map(([k, algus, eesti, , maakonnad]) => [k, { algus, eesti, mk: maakonnad }])); A0 = a.read[0][3]; aasta = A1 = +a.kuni; if (a.rahvas[0] === A1 + 1) RAHVAS = a.rahvas[1]; laoKohad(); MKT = MKD.k.map(K => kujundiks(K.map(lahtikujund)));
  const mis = (x, y) => valdSiin(x, y)?.mk ?? -1, sea = i => { mk = i; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const i = mis(x, y); if (i >= 0) sea(i); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0)); laePind(() => L.uuesti());
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [0, 1, 2, 3].map(i => A0 + Math.round((A1 - A0) * i / 3)).map(v => [v, `${v}`]), mangi: 2.4, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-l], [data-m]'); if (!b) return; if (b.dataset.l) { liik = b.dataset.l; naita(); } else sea(+b.dataset.m); };
})();
